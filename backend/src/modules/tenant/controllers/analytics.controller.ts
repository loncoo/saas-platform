import { Controller, Get } from '@nestjs/common';
import { AnalyticsService } from '../services/analytics.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Analytics')
@ApiBearerAuth()
@Controller('tenant/analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get main dashboard stats' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('production-trend')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get production trend data' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  getProductionTrend() {
    return this.analyticsService.getProductionTrend();
  }

  @Get('financial-trend')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get financial trend data (Sales vs Purchase)' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  getFinancialTrend() {
    return this.analyticsService.getFinancialTrend();
  }
}
