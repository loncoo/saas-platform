import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { WorkOrderService, CreateWorkOrderDto, UpdateWorkOrderDto } from '../services/work-order.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Work Order')
@ApiBearerAuth()
@Controller('tenant/work-orders')
export class WorkOrderController {
  constructor(private readonly workOrderService: WorkOrderService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create Work Order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateWorkOrderDto) {
    return this.workOrderService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List Work Orders' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.workOrderService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get Work Order by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.workOrderService.findOne(id);
  }

  @Patch(':id/status')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update Work Order Status (e.g. RELEASED)' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiBody({ schema: { type: 'object', properties: { status: { type: 'string' } } } })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.workOrderService.updateStatus(id, status);
  }
}
