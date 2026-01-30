import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { WorkstationService, CreateWorkstationDto, UpdateWorkstationDto } from '../services/workstation.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Workstation')
@ApiBearerAuth()
@Controller('tenant/workstations')
export class WorkstationController {
  constructor(private readonly workstationService: WorkstationService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create Workstation' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateWorkstationDto) {
    return this.workstationService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List Workstations' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.workstationService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get Workstation by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.workstationService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update Workstation' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateDto: UpdateWorkstationDto) {
    return this.workstationService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Delete Workstation' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.workstationService.remove(id);
  }
}
