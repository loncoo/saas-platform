import { Module } from '@nestjs/common';
import { TenantAdminController } from './controllers/tenant-admin.controller';
import { TenantAdminService } from './services/tenant-admin.service';

@Module({
  controllers: [TenantAdminController],
  providers: [TenantAdminService]
})
export class PlatformModule {}
