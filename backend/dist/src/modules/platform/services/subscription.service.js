"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var SubscriptionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionService = exports.ProcessPaymentDto = exports.CreateTenantSubscriptionDto = exports.CreateSubscriptionPlanDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateSubscriptionPlanDto {
}
exports.CreateSubscriptionPlanDto = CreateSubscriptionPlanDto;
class CreateTenantSubscriptionDto {
}
exports.CreateTenantSubscriptionDto = CreateTenantSubscriptionDto;
class ProcessPaymentDto {
}
exports.ProcessPaymentDto = ProcessPaymentDto;
let SubscriptionService = SubscriptionService_1 = class SubscriptionService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(SubscriptionService_1.name);
    }
    async createSubscriptionPlan(dto) {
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
    async getSubscriptionPlans() {
        return this.prisma.subscriptionPlan.findMany({
            where: { status: 'ACTIVE' },
        });
    }
    async updateSubscriptionPlan(id, dto) {
        return this.prisma.subscriptionPlan.update({
            where: { id },
            data: dto,
        });
    }
    async deactivateSubscriptionPlan(id) {
        return this.prisma.subscriptionPlan.update({
            where: { id },
            data: { status: 'INACTIVE' },
        });
    }
    async createTenantSubscription(dto) {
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
        await this.generateBillForSubscription(subscription.id);
        return subscription;
    }
    async getTenantSubscriptions(tenantId) {
        return this.prisma.tenantSubscription.findMany({
            where: { tenantId },
            include: { plan: true },
        });
    }
    async getSubscriptionById(id) {
        return this.prisma.tenantSubscription.findUnique({
            where: { id },
            include: { plan: true, tenant: true },
        });
    }
    async renewSubscription(id) {
        const subscription = await this.getSubscriptionById(id);
        if (!subscription) {
            throw new Error('Subscription not found');
        }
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
        await this.generateBillForSubscription(updatedSubscription.id);
        return updatedSubscription;
    }
    async cancelSubscription(id) {
        return this.prisma.tenantSubscription.update({
            where: { id },
            data: { status: 'CANCELLED' },
        });
    }
    async generateBillForSubscription(subscriptionId) {
        const subscription = await this.getSubscriptionById(subscriptionId);
        if (!subscription) {
            throw new Error('Subscription not found');
        }
        const today = new Date();
        const billingPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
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
    async getBills(tenantId) {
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
    async getBillById(id) {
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
    async processPayment(dto) {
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
    async autoRenewSubscriptions() {
        const today = new Date();
        const expiringSubscriptions = await this.prisma.tenantSubscription.findMany({
            where: {
                status: 'ACTIVE',
                autoRenew: true,
                endDate: {
                    lte: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000),
                },
            },
            include: { plan: true },
        });
        for (const subscription of expiringSubscriptions) {
            await this.renewSubscription(subscription.id);
            this.logger.log(`Auto-renewed subscription ${subscription.id} for tenant ${subscription.tenantId}`);
        }
    }
    async checkOverdueBills() {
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
};
exports.SubscriptionService = SubscriptionService;
exports.SubscriptionService = SubscriptionService = SubscriptionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SubscriptionService);
//# sourceMappingURL=subscription.service.js.map