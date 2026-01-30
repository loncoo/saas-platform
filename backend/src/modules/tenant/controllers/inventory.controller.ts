import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { InventoryService, CreateStockTransactionDto } from '../services/inventory.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Inventory')
@ApiBearerAuth()
@Controller('tenant/inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('stocks')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get current stock levels' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiQuery({ name: 'warehouseId', required: false })
  @ApiQuery({ name: 'productId', required: false })
  getStocks(
      @Query('warehouseId') warehouseId?: string,
      @Query('productId') productId?: string
  ) {
    return this.inventoryService.findAll(warehouseId, productId);
  }

  @Get('transactions')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get stock transactions' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiQuery({ name: 'warehouseId', required: false })
  @ApiQuery({ name: 'productId', required: false })
  getTransactions(
      @Query('warehouseId') warehouseId?: string,
      @Query('productId') productId?: string
  ) {
    return this.inventoryService.getTransactions(warehouseId, productId);
  }

  @Post('transactions')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create stock transaction (In/Out)' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  createTransaction(@Body() dto: CreateStockTransactionDto) {
    return this.inventoryService.createTransaction(dto);
  }
}
