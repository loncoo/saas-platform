import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { RoleService, CreateRoleDto, UpdateRoleDto } from '../services/role.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

class AssignPermissionsDto {
  permissionIds: string[];
}

@ApiTags('Tenant Role Management')
@ApiBearerAuth()
@Controller('tenant/roles')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Post()
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Create role' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.roleService.create(createRoleDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List all roles' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.roleService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get role by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.roleService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Update role' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.roleService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Delete role' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.roleService.remove(id);
  }

  @Post(':id/assign-permissions')
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Assign permissions to role' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  assignPermissions(@Param('id') id: string, @Body() assignPermissionsDto: AssignPermissionsDto) {
    return this.roleService.assignPermissions(id, assignPermissionsDto.permissionIds);
  }
}
