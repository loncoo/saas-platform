import { Controller, Get } from '@nestjs/common';
import { PermissionService } from '../services/permission.service';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Permissions')
@ApiBearerAuth()
@Controller('tenant/permissions')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get()
  @Roles({ roles: ['user', 'admin'] }) // Allow authenticated users to see permissions? Or just admin?
  // Ideally, only admins configure roles, but user might need to see own permissions (via /me endpoint usually).
  // For this list endpoint, it's for role configuration, so maybe admin only.
  // But let's keep it open for 'user' role for now as we don't have strict separation yet.
  @ApiOperation({ summary: 'List all permissions' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.permissionService.findAll();
  }
}
