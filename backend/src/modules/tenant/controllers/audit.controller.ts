import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';
import { AuditService } from '../services/audit.service';

@ApiTags('Tenant Audit Logs')
@ApiBearerAuth()
@Controller('tenant/audit-logs')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles({ roles: ['admin'] }) // Only admins can view audit logs
  @ApiOperation({ summary: 'Get audit logs' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'module', required: false })
  @ApiQuery({ name: 'action', required: false })
  findAll(@Query() query: any) {
    return this.auditService.findAll(query);
  }
}