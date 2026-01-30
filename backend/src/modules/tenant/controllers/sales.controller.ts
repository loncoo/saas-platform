import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { SalesService, CreateSalesOrderDto, UpdateSalesOrderDto } from '../services/sales.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Sales')
@ApiBearerAuth()
@Controller('tenant/sales-orders')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create sales order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateSalesOrderDto) {
    return this.salesService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List all sales orders' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.salesService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get sales order by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.salesService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update sales order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateDto: UpdateSalesOrderDto) {
    return this.salesService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Delete sales order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.salesService.remove(id);
  }
}
