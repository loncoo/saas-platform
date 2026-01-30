import { PrismaService } from '../../../prisma/prisma.service';
import { SubscriptionPlan, TenantSubscription, Bill } from '@prisma/client';
export declare class CreateSubscriptionPlanDto {
    name: string;
    description: string;
    price: number;
    period: string;
    features: any;
}
export declare class CreateTenantSubscriptionDto {
    tenantId: string;
    planId: string;
    startDate: Date;
    endDate: Date;
    autoRenew: boolean;
}
export declare class ProcessPaymentDto {
    billId: string;
    paymentMethod: string;
    transactionId: string;
}
export declare class SubscriptionService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    createSubscriptionPlan(dto: CreateSubscriptionPlanDto): Promise<SubscriptionPlan>;
    getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
    updateSubscriptionPlan(id: string, dto: Partial<CreateSubscriptionPlanDto>): Promise<SubscriptionPlan>;
    deactivateSubscriptionPlan(id: string): Promise<SubscriptionPlan>;
    createTenantSubscription(dto: CreateTenantSubscriptionDto): Promise<TenantSubscription>;
    getTenantSubscriptions(tenantId: string): Promise<TenantSubscription[]>;
    getSubscriptionById(id: string): Promise<TenantSubscription & {
        plan: SubscriptionPlan;
    } | null>;
    renewSubscription(id: string): Promise<TenantSubscription>;
    cancelSubscription(id: string): Promise<TenantSubscription>;
    generateBillForSubscription(subscriptionId: string): Promise<Bill>;
    getBills(tenantId?: string): Promise<Bill[]>;
    getBillById(id: string): Promise<Bill | null>;
    processPayment(dto: ProcessPaymentDto): Promise<Bill>;
    autoRenewSubscriptions(): Promise<void>;
    checkOverdueBills(): Promise<void>;
}
