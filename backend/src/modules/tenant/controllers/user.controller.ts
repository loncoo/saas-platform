import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { UserService, CreateUserDto, UpdateUserDto } from '../services/user.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

class AssignRolesDto {
  roleIds: string[];
}

@ApiTags('Tenant User Management')
@ApiBearerAuth()
@Controller('tenant/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Create user' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List all users' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Update user' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Delete user' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }

  @Post(':id/assign-roles')
  @Roles({ roles: ['admin'] })
  @ApiOperation({ summary: 'Assign roles to user' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  assignRoles(@Param('id') id: string, @Body() assignRolesDto: AssignRolesDto) {
    return this.userService.assignRoles(id, assignRolesDto.roleIds);
  }
}
