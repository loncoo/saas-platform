import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ProductService, CreateProductDto, UpdateProductDto } from '../services/product.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Product')
@ApiBearerAuth()
@Controller('tenant/products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create product' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List all products' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get product by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update product' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(id, updateProductDto);
  }

  @Delete(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Delete product' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
}
