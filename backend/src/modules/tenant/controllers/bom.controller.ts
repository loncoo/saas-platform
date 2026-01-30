import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { BomService, CreateBomDto, UpdateBomDto, CreateBomItemDto } from '../services/bom.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant BOM')
@ApiBearerAuth()
@Controller('tenant/boms')
export class BomController {
  constructor(private readonly bomService: BomService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create BOM' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createBomDto: CreateBomDto) {
    return this.bomService.create(createBomDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List all BOMs' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiQuery({ name: 'productId', required: false })
  findAll(@Query('productId') productId?: string) {
    return this.bomService.findAll(productId);
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get BOM by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.bomService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update BOM header' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateBomDto: UpdateBomDto) {
    return this.bomService.update(id, updateBomDto);
  }

  @Delete(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Delete BOM' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.bomService.remove(id);
  }

  @Post(':id/items')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Add item to BOM' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  addItem(@Param('id') id: string, @Body() item: CreateBomItemDto) {
      return this.bomService.addItem(id, item);
  }

  @Delete('items/:itemId')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Remove item from BOM' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  removeItem(@Param('itemId') itemId: string) {
      return this.bomService.removeItem(itemId);
  }
}
