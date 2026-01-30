import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ProductionPlanService, CreateProductionPlanDto, UpdateProductionPlanDto } from '../services/production-plan.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Production Plan')
@ApiBearerAuth()
@Controller('tenant/production-plans')
export class ProductionPlanController {
  constructor(private readonly planService: ProductionPlanService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create Production Plan' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateProductionPlanDto) {
    return this.planService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List Production Plans' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.planService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get Production Plan by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.planService.findOne(id);
  }

  @Patch(':id/publish')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Publish Production Plan' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  publish(@Param('id') id: string) {
    return this.planService.publish(id);
  }
}
