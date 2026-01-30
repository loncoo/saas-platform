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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionController = void 0;
const common_1 = require("@nestjs/common");
const subscription_service_1 = require("../services/subscription.service");
let SubscriptionController = class SubscriptionController {
    constructor(subscriptionService) {
        this.subscriptionService = subscriptionService;
    }
    async createSubscriptionPlan(dto) {
        return this.subscriptionService.createSubscriptionPlan(dto);
    }
    async getSubscriptionPlans() {
        return this.subscriptionService.getSubscriptionPlans();
    }
    async updateSubscriptionPlan(id, dto) {
        return this.subscriptionService.updateSubscriptionPlan(id, dto);
    }
    async deactivateSubscriptionPlan(id) {
        return this.subscriptionService.deactivateSubscriptionPlan(id);
    }
    async createTenantSubscription(dto) {
        return this.subscriptionService.createTenantSubscription(dto);
    }
    async getTenantSubscriptions(tenantId) {
        return this.subscriptionService.getTenantSubscriptions(tenantId);
    }
    async getSubscriptionById(id) {
        return this.subscriptionService.getSubscriptionById(id);
    }
    async renewSubscription(id) {
        return this.subscriptionService.renewSubscription(id);
    }
    async cancelSubscription(id) {
        return this.subscriptionService.cancelSubscription(id);
    }
    async getBills(tenantId) {
        return this.subscriptionService.getBills(tenantId);
    }
    async getBillById(id) {
        return this.subscriptionService.getBillById(id);
    }
    async processPayment(id, dto) {
        return this.subscriptionService.processPayment(Object.assign(Object.assign({}, dto), { billId: id }));
    }
    async autoRenewSubscriptions() {
        await this.subscriptionService.autoRenewSubscriptions();
        return { message: 'Auto-renew process completed' };
    }
    async checkOverdueBills() {
        await this.subscriptionService.checkOverdueBills();
        return { message: 'Overdue check process completed' };
    }
};
exports.SubscriptionController = SubscriptionController;
__decorate([
    (0, common_1.Post)('plans'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [subscription_service_1.CreateSubscriptionPlanDto]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "createSubscriptionPlan", null);
__decorate([
    (0, common_1.Get)('plans'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "getSubscriptionPlans", null);
__decorate([
    (0, common_1.Put)('plans/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "updateSubscriptionPlan", null);
__decorate([
    (0, common_1.Delete)('plans/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "deactivateSubscriptionPlan", null);
__decorate([
    (0, common_1.Post)('tenant'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [subscription_service_1.CreateTenantSubscriptionDto]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "createTenantSubscription", null);
__decorate([
    (0, common_1.Get)('tenant'),
    __param(0, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "getTenantSubscriptions", null);
__decorate([
    (0, common_1.Get)('tenant/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "getSubscriptionById", null);
__decorate([
    (0, common_1.Post)('tenant/:id/renew'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "renewSubscription", null);
__decorate([
    (0, common_1.Post)('tenant/:id/cancel'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "cancelSubscription", null);
__decorate([
    (0, common_1.Get)('bills'),
    __param(0, (0, common_1.Query)('tenantId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "getBills", null);
__decorate([
    (0, common_1.Get)('bills/:id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "getBillById", null);
__decorate([
    (0, common_1.Post)('bills/:id/pay'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, subscription_service_1.ProcessPaymentDto]),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "processPayment", null);
__decorate([
    (0, common_1.Post)('auto-renew'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "autoRenewSubscriptions", null);
__decorate([
    (0, common_1.Post)('check-overdue'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SubscriptionController.prototype, "checkOverdueBills", null);
exports.SubscriptionController = SubscriptionController = __decorate([
    (0, common_1.Controller)('admin/subscriptions'),
    __metadata("design:paramtypes", [subscription_service_1.SubscriptionService])
], SubscriptionController);
//# sourceMappingURL=subscription.controller.js.map