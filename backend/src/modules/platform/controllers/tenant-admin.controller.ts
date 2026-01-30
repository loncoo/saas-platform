import { Controller, Post, Body, Get, Patch, Param } from '@nestjs/common';
import { TenantAdminService, CreateTenantDto } from '../services/tenant-admin.service';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Platform Admin')
@ApiBearerAuth()
@Controller('admin/tenants')
export class TenantAdminController {
  constructor(private readonly tenantAdminService: TenantAdminService) {}

  @Post()
  @Roles({ roles: ['admin'] }) // Realm role 'admin'
  @ApiOperation({ summary: 'Create a new tenant and provision schema' })
  create(@Body() createTenantDto: CreateTenantDto) {
    return this.tenantAdminService.createTenant(createTenantDto);
  }

  @Get()
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'List all tenants' })
  findAll() {
    return this.tenantAdminService.findAll();
  }

  @Patch(':id/status')
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Update tenant status (ACTIVE, SUSPENDED, ARCHIVED)' })
  @ApiBody({ schema: { type: 'object', properties: { status: { type: 'string' } } } })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.tenantAdminService.updateStatus(id, status);
  }
}
