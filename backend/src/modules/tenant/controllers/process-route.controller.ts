import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ProcessRouteService, CreateProcessRouteDto, UpdateProcessRouteDto } from '../services/process-route.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Process Route')
@ApiBearerAuth()
@Controller('tenant/process-routes')
export class ProcessRouteController {
  constructor(private readonly processRouteService: ProcessRouteService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create Process Route' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateProcessRouteDto) {
    return this.processRouteService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List Process Routes' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiQuery({ name: 'productId', required: false })
  findAll(@Query('productId') productId?: string) {
    return this.processRouteService.findAll(productId);
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get Process Route by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.processRouteService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update Process Route header' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateDto: UpdateProcessRouteDto) {
    return this.processRouteService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Delete Process Route' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.processRouteService.remove(id);
  }
}
