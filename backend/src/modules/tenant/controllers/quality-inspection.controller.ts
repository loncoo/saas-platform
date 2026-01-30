import { Controller, Get, Post, Body, Patch, Param, Query } from '@nestjs/common';
import { QualityInspectionService, CreateQualityInspectionDto, UpdateQualityInspectionDto } from '../services/quality-inspection.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Quality Control')
@ApiBearerAuth()
@Controller('tenant/quality-inspections')
export class QualityInspectionController {
  constructor(private readonly inspectionService: QualityInspectionService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create Quality Inspection' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateQualityInspectionDto) {
    return this.inspectionService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List Inspections' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  @ApiQuery({ name: 'workOrderId', required: false })
  findAll(@Query('workOrderId') workOrderId?: string) {
    return this.inspectionService.findAll(workOrderId);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update Inspection Result' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateDto: UpdateQualityInspectionDto) {
    return this.inspectionService.update(id, updateDto);
  }
}
