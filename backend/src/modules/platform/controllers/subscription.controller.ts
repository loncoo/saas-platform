import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { SubscriptionService, CreateSubscriptionPlanDto, CreateTenantSubscriptionDto, ProcessPaymentDto } from '../services/subscription.service';
import { SubscriptionPlan, TenantSubscription, Bill } from '@prisma/client';

@Controller('admin/subscriptions')
export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  // Subscription Plan Management
  @Post('plans')
  async createSubscriptionPlan(@Body() dto: CreateSubscriptionPlanDto): Promise<SubscriptionPlan> {
    return this.subscriptionService.createSubscriptionPlan(dto);
  }

  @Get('plans')
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return this.subscriptionService.getSubscriptionPlans();
  }

  @Put('plans/:id')
  async updateSubscriptionPlan(
    @Param('id') id: string,
    @Body() dto: Partial<CreateSubscriptionPlanDto>
  ): Promise<SubscriptionPlan> {
    return this.subscriptionService.updateSubscriptionPlan(id, dto);
  }

  @Delete('plans/:id')
  async deactivateSubscriptionPlan(@Param('id') id: string): Promise<SubscriptionPlan> {
    return this.subscriptionService.deactivateSubscriptionPlan(id);
  }

  // Tenant Subscription Management
  @Post('tenant')
  async createTenantSubscription(@Body() dto: CreateTenantSubscriptionDto): Promise<TenantSubscription> {
    return this.subscriptionService.createTenantSubscription(dto);
  }

  @Get('tenant')
  async getTenantSubscriptions(@Query('tenantId') tenantId: string): Promise<TenantSubscription[]> {
    return this.subscriptionService.getTenantSubscriptions(tenantId);
  }

  @Get('tenant/:id')
  async getSubscriptionById(@Param('id') id: string): Promise<TenantSubscription | null> {
    return this.subscriptionService.getSubscriptionById(id);
  }

  @Post('tenant/:id/renew')
  async renewSubscription(@Param('id') id: string): Promise<TenantSubscription> {
    return this.subscriptionService.renewSubscription(id);
  }

  @Post('tenant/:id/cancel')
  async cancelSubscription(@Param('id') id: string): Promise<TenantSubscription> {
    return this.subscriptionService.cancelSubscription(id);
  }

  // Billing Management
  @Get('bills')
  async getBills(@Query('tenantId') tenantId?: string): Promise<Bill[]> {
    return this.subscriptionService.getBills(tenantId);
  }

  @Get('bills/:id')
  async getBillById(@Param('id') id: string): Promise<Bill | null> {
    return this.subscriptionService.getBillById(id);
  }

  @Post('bills/:id/pay')
  async processPayment(
    @Param('id') id: string,
    @Body() dto: ProcessPaymentDto
  ): Promise<Bill> {
    return this.subscriptionService.processPayment({ ...dto, billId: id });
  }

  // Auto-renew and overdue check endpoints (for cron jobs)
  @Post('auto-renew')
  async autoRenewSubscriptions(): Promise<{ message: string }> {
    await this.subscriptionService.autoRenewSubscriptions();
    return { message: 'Auto-renew process completed' };
  }

  @Post('check-overdue')
  async checkOverdueBills(): Promise<{ message: string }> {
    await this.subscriptionService.checkOverdueBills();
    return { message: 'Overdue check process completed' };
  }
}
