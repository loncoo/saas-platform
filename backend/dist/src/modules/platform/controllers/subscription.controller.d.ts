import { SubscriptionService, CreateSubscriptionPlanDto, CreateTenantSubscriptionDto, ProcessPaymentDto } from '../services/subscription.service';
import { SubscriptionPlan, TenantSubscription, Bill } from '@prisma/client';
export declare class SubscriptionController {
    private subscriptionService;
    constructor(subscriptionService: SubscriptionService);
    createSubscriptionPlan(dto: CreateSubscriptionPlanDto): Promise<SubscriptionPlan>;
    getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
    updateSubscriptionPlan(id: string, dto: Partial<CreateSubscriptionPlanDto>): Promise<SubscriptionPlan>;
    deactivateSubscriptionPlan(id: string): Promise<SubscriptionPlan>;
    createTenantSubscription(dto: CreateTenantSubscriptionDto): Promise<TenantSubscription>;
    getTenantSubscriptions(tenantId: string): Promise<TenantSubscription[]>;
    getSubscriptionById(id: string): Promise<TenantSubscription | null>;
    renewSubscription(id: string): Promise<TenantSubscription>;
    cancelSubscription(id: string): Promise<TenantSubscription>;
    getBills(tenantId?: string): Promise<Bill[]>;
    getBillById(id: string): Promise<Bill | null>;
    processPayment(id: string, dto: ProcessPaymentDto): Promise<Bill>;
    autoRenewSubscriptions(): Promise<{
        message: string;
    }>;
    checkOverdueBills(): Promise<{
        message: string;
    }>;
}
