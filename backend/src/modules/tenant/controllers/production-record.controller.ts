import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ProductionRecordService, CreateProductionRecordDto } from '../services/production-record.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Production Record (Execution)')
@ApiBearerAuth()
@Controller('tenant/production-records')
export class ProductionRecordController {
  constructor(private readonly recordService: ProductionRecordService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Report Production (Feedback)' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateProductionRecordDto) {
    return this.recordService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List Production Records' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiQuery({ name: 'workOrderId', required: false })
  findAll(@Query('workOrderId') workOrderId?: string) {
    return this.recordService.findAll(workOrderId);
  }
}
