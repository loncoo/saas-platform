import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PurchaseService, CreatePurchaseOrderDto, UpdatePurchaseOrderDto } from '../services/purchase.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Purchase')
@ApiBearerAuth()
@Controller('tenant/purchase-orders')
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create purchase order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreatePurchaseOrderDto) {
    return this.purchaseService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List all purchase orders' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.purchaseService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get purchase order by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.purchaseService.findOne(id);
  }

  @Patch(':id/status')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update purchase order status' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.purchaseService.updateStatus(id, status);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update purchase order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateDto: UpdatePurchaseOrderDto) {
    // For now, this just proxies to updateStatus if status is present, 
    // but ideally should be separate. 
    // Let's keep updateStatus separate logic.
    if (updateDto.status) {
        return this.purchaseService.updateStatus(id, updateDto.status);
    }
    // Fallback for other updates not implemented in service yet
    return { message: 'Only status update is fully supported via specific endpoint' };
  }

  @Delete(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Delete purchase order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.purchaseService.remove(id);
  }
}
