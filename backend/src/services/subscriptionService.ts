import { PrismaClient, Subscription, Plan, Invoice, SubscriptionStatus, BillingCycle, InvoiceStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

export interface CreateSubscriptionData {
  tenantId: string;
  planId: string;
  startDate: Date;
  billingCycle?: BillingCycle;
  autoRenew?: boolean;
  trialDays?: number;
}

export interface UpdateSubscriptionData {
  planId?: string;
  status?: SubscriptionStatus;
  autoRenew?: boolean;
  endDate?: Date;
}

export interface CreatePlanData {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  billingCycle?: BillingCycle;
  features?: any;
  isActive?: boolean;
}

export interface UpdatePlanData {
  name?: string;
  description?: string;
  price?: number;
  currency?: string;
  billingCycle?: BillingCycle;
  features?: any;
  isActive?: boolean;
}

export class SubscriptionService {
  /**
   * Create a new subscription
   */
  async createSubscription(data: CreateSubscriptionData): Promise<Subscription> {
    // Get the plan details
    const plan = await prisma.plan.findUnique({
      where: { id: data.planId },
    });

    if (!plan) {
      throw new Error('Plan not found');
    }

    // Check if tenant already has an active subscription
    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        tenantId: data.tenantId,
        status: {
          in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PENDING],
        },
      },
    });

    if (existingSubscription) {
      throw new Error('Tenant already has an active subscription');
    }

    // Calculate trial end date if trial days are specified
    let trialEndDate: Date | undefined;
    if (data.trialDays && data.trialDays > 0) {
      trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + data.trialDays);
    }

    // Create the subscription
    const subscription = await prisma.subscription.create({
      data: {
        tenantId: data.tenantId,
        planId: data.planId,
        status: SubscriptionStatus.PENDING,
        startDate: data.startDate,
        billingCycle: data.billingCycle || BillingCycle.MONTHLY,
        autoRenew: data.autoRenew ?? true,
        amount: plan.price,
        currency: plan.currency,
        trialEndDate: trialEndDate || null,
      },
    });

    // Create the first invoice if not in trial
    if (!trialEndDate || trialEndDate < new Date()) {
      await this.createInvoiceForSubscription(subscription.id);
    }

    return subscription;
  }

  /**
   * Create an invoice for a subscription
   */
  private async createInvoiceForSubscription(subscriptionId: string): Promise<Invoice> {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        plan: true,
        tenant: true,
      },
    });

    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Calculate due date based on billing cycle
    const dueDate = new Date(subscription.startDate);
    switch (subscription.billingCycle) {
      case BillingCycle.DAILY:
        dueDate.setDate(dueDate.getDate() + 1);
        break;
      case BillingCycle.WEEKLY:
        dueDate.setDate(dueDate.getDate() + 7);
        break;
      case BillingCycle.MONTHLY:
        dueDate.setMonth(dueDate.getMonth() + 1);
        break;
      case BillingCycle.YEARLY:
        dueDate.setFullYear(dueDate.getFullYear() + 1);
        break;
    }

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    // Create invoice items
    const invoiceItems = [
      {
        description: subscription.plan.name,
        quantity: 1,
        unitPrice: subscription.amount,
        total: subscription.amount,
      }
    ];

    const totalAmount = subscription.amount;
    const taxAmount = 0; // Simplified - in real app, calculate based on tenant location
    const discountAmount = 0; // Simplified - in real app, apply discounts if any

    const invoice = await prisma.invoice.create({
      data: {
        tenantId: subscription.tenantId,
        subscriptionId: subscription.id,
        invoiceNumber,
        amount: totalAmount,
        currency: subscription.currency,
        status: InvoiceStatus.ISSUED,
        dueDate,
        items: invoiceItems,
        totalAmount,
        taxAmount,
        discountAmount,
      },
    });

    return invoice;
  }

  /**
   * Get subscription by ID
   */
  async getSubscriptionById(id: string): Promise<Subscription | null> {
    return prisma.subscription.findUnique({
      where: { id },
      include: {
        tenant: true,
        plan: true,
      },
    });
  }

  /**
   * Get subscription by tenant ID
   */
  async getSubscriptionByTenantId(tenantId: string): Promise<Subscription | null> {
    return prisma.subscription.findFirst({
      where: {
        tenantId,
        status: {
          in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PENDING],
        },
      },
      include: {
        tenant: true,
        plan: true,
      },
    });
  }

  /**
   * Update subscription
   */
  async updateSubscription(id: string, data: UpdateSubscriptionData): Promise<Subscription> {
    return prisma.subscription.update({
      where: { id },
      data,
    });
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(id: string): Promise<Subscription> {
    return prisma.subscription.update({
      where: { id },
      data: {
        status: SubscriptionStatus.CANCELLED,
        endDate: new Date(),
      },
    });
  }

  /**
   * Get all subscriptions for a tenant
   */
  async getSubscriptionsByTenantId(tenantId: string): Promise<Subscription[]> {
    return prisma.subscription.findMany({
      where: { tenantId },
      include: {
        plan: true,
      },
    });
  }

  /**
   * Create a new pricing plan
   */
  async createPlan(data: CreatePlanData): Promise<Plan> {
    return prisma.plan.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        currency: data.currency || 'USD',
        billingCycle: data.billingCycle || BillingCycle.MONTHLY,
        features: data.features || {},
        isActive: data.isActive ?? true,
      },
    });
  }

  /**
   * Get plan by ID
   */
  async getPlanById(id: string): Promise<Plan | null> {
    return prisma.plan.findUnique({
      where: { id },
    });
  }

  /**
   * Get all active plans
   */
  async getActivePlans(): Promise<Plan[]> {
    return prisma.plan.findMany({
      where: { isActive: true },
    });
  }

  /**
   * Update plan
   */
  async updatePlan(id: string, data: UpdatePlanData): Promise<Plan> {
    return prisma.plan.update({
      where: { id },
      data,
    });
  }

  /**
   * Activate/deactivate plan
   */
  async togglePlanActivation(id: string, isActive: boolean): Promise<Plan> {
    return prisma.plan.update({
      where: { id },
      data: { isActive },
    });
  }

  /**
   * Get all invoices for a subscription
   */
  async getInvoicesBySubscriptionId(subscriptionId: string): Promise<Invoice[]> {
    return prisma.invoice.findMany({
      where: { subscriptionId },
    });
  }

  /**
   * Get all invoices for a tenant
   */
  async getInvoicesByTenantId(tenantId: string): Promise<Invoice[]> {
    return prisma.invoice.findMany({
      where: { tenantId },
      include: {
        subscription: {
          include: {
            plan: true,
          },
        },
      },
    });
  }

  /**
   * Process subscription renewal
   */
  async processRenewal(subscriptionId: string): Promise<void> {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
      include: {
        plan: true,
        tenant: true,
      },
    });

    if (!subscription || !subscription.autoRenew || subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new Error('Cannot renew subscription');
    }

    // Create new invoice for renewal
    await this.createInvoiceForSubscription(subscriptionId);
  }
}