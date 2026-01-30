import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { SubscriptionPlan, TenantSubscription, Bill } from '@prisma/client';

export class CreateSubscriptionPlanDto {
  name: string;
  description: string;
  price: number;
  period: string; // MONTHLY, QUARTERLY, YEARLY
  features: any;
}

export class CreateTenantSubscriptionDto {
  tenantId: string;
  planId: string;
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
}

export class ProcessPaymentDto {
  billId: string;
  paymentMethod: string;
  transactionId: string;
}

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(private prisma: PrismaService) {}

  // Subscription Plan Management
  async createSubscriptionPlan(dto: CreateSubscriptionPlanDto): Promise<SubscriptionPlan> {
    return this.prisma.subscriptionPlan.create({
      data: {
        name: dto.name,
        description: dto.description,
        price: dto.price,
        period: dto.period,
        features: dto.features,
        status: 'ACTIVE',
      },
    });
  }

  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return this.prisma.subscriptionPlan.findMany({
      where: { status: 'ACTIVE' },
    });
  }

  async updateSubscriptionPlan(id: string, dto: Partial<CreateSubscriptionPlanDto>): Promise<SubscriptionPlan> {
    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: dto,
    });
  }

  async deactivateSubscriptionPlan(id: string): Promise<SubscriptionPlan> {
    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: { status: 'INACTIVE' },
    });
  }

  // Tenant Subscription Management
  async createTenantSubscription(dto: CreateTenantSubscriptionDto): Promise<TenantSubscription> {
    const subscription = await this.prisma.tenantSubscription.create({
      data: {
        tenantId: dto.tenantId,
        planId: dto.planId,
        startDate: dto.startDate,
        endDate: dto.endDate,
        status: 'ACTIVE',
        autoRenew: dto.autoRenew,
      },
    });

    // Generate initial bill
    await this.generateBillForSubscription(subscription.id);

    return subscription;
  }

  async getTenantSubscriptions(tenantId: string): Promise<TenantSubscription[]> {
    return this.prisma.tenantSubscription.findMany({
      where: { tenantId },
      include: { plan: true },
    });
  }

  async getSubscriptionById(id: string): Promise<TenantSubscription & { plan: SubscriptionPlan } | null> {
    return this.prisma.tenantSubscription.findUnique({
      where: { id },
      include: { plan: true, tenant: true },
    }) as any;
  }

  async renewSubscription(id: string): Promise<TenantSubscription> {
    const subscription = await this.getSubscriptionById(id);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Calculate new end date based on plan period
    let newEndDate = new Date(subscription.endDate);
    switch (subscription.plan.period) {
      case 'MONTHLY':
        newEndDate.setMonth(newEndDate.getMonth() + 1);
        break;
      case 'QUARTERLY':
        newEndDate.setMonth(newEndDate.getMonth() + 3);
        break;
      case 'YEARLY':
        newEndDate.setFullYear(newEndDate.getFullYear() + 1);
        break;
      default:
        throw new Error('Invalid plan period');
    }

    const updatedSubscription = await this.prisma.tenantSubscription.update({
      where: { id },
      data: {
        endDate: newEndDate,
        status: 'ACTIVE',
      },
    });

    // Generate bill for renewal
    await this.generateBillForSubscription(updatedSubscription.id);

    return updatedSubscription;
  }

  async cancelSubscription(id: string): Promise<TenantSubscription> {
    return this.prisma.tenantSubscription.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }

  // Billing Management
  async generateBillForSubscription(subscriptionId: string): Promise<Bill> {
    const subscription = await this.getSubscriptionById(subscriptionId);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    // Calculate billing period
    const today = new Date();
    const billingPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

    // Calculate due date (15 days after bill generation)
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 15);

    return this.prisma.bill.create({
      data: {
        tenantId: subscription.tenantId,
        subscriptionId: subscription.id,
        amount: subscription.plan.price,
        billingPeriod,
        dueDate,
        status: 'PENDING',
      },
    });
  }

  async getBills(tenantId?: string): Promise<Bill[]> {
    const where = tenantId ? { tenantId } : {};
    return this.prisma.bill.findMany({
      where,
      include: {
        subscription: {
          include: {
            plan: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBillById(id: string): Promise<Bill | null> {
    return this.prisma.bill.findUnique({
      where: { id },
      include: {
        subscription: {
          include: {
            plan: true,
            tenant: true,
          },
        },
      },
    });
  }

  async processPayment(dto: ProcessPaymentDto): Promise<Bill> {
    const bill = await this.getBillById(dto.billId);
    if (!bill) {
      throw new Error('Bill not found');
    }

    return this.prisma.bill.update({
      where: { id: dto.billId },
      data: {
        status: 'PAID',
        paymentMethod: dto.paymentMethod,
        transactionId: dto.transactionId,
      },
    });
  }

  // Auto-renew subscriptions
  async autoRenewSubscriptions(): Promise<void> {
    const today = new Date();
    const expiringSubscriptions = await this.prisma.tenantSubscription.findMany({
      where: {
        status: 'ACTIVE',
        autoRenew: true,
        endDate: {
          lte: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000), // Expiring within 7 days
        },
      },
      include: { plan: true },
    });

    for (const subscription of expiringSubscriptions) {
      await this.renewSubscription(subscription.id);
      this.logger.log(`Auto-renewed subscription ${subscription.id} for tenant ${subscription.tenantId}`);
    }
  }

  // Check for overdue bills
  async checkOverdueBills(): Promise<void> {
    const today = new Date();
    const overdueBills = await this.prisma.bill.findMany({
      where: {
        status: 'PENDING',
        dueDate: { lte: today },
      },
      include: {
        subscription: {
          include: {
            tenant: true,
          },
        },
      },
    });

    for (const bill of overdueBills) {
      await this.prisma.bill.update({
        where: { id: bill.id },
        data: { status: 'OVERDUE' },
      });

      // Suspend subscription if bill is overdue by more than 14 days
      const daysOverdue = Math.floor((today.getTime() - bill.dueDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysOverdue > 14) {
        await this.prisma.tenantSubscription.update({
          where: { id: bill.subscriptionId },
          data: { status: 'SUSPENDED' },
        });
        this.logger.log(`Suspended subscription ${bill.subscriptionId} due to overdue payment`);
      }
    }
  }
}
