import { Module } from '@nestjs/common';
import { TenantAdminController } from './controllers/tenant-admin.controller';
import { TenantAdminService } from './services/tenant-admin.service';
import { SubscriptionController } from './controllers/subscription.controller';
import { SubscriptionService } from './services/subscription.service';

@Module({
  controllers: [TenantAdminController, SubscriptionController],
  providers: [TenantAdminService, SubscriptionService]
})
export class PlatformModule {}
