import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { OutsourcingService, CreateOutsourcingOrderDto, UpdateOutsourcingOrderDto } from '../services/outsourcing.service';
import { ApiTags, ApiOperation, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('Tenant Outsourcing')
@ApiBearerAuth()
@Controller('tenant/outsourcing-orders')
export class OutsourcingController {
  constructor(private readonly outsourcingService: OutsourcingService) {}

  @Post()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Create outsourcing order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  create(@Body() createDto: CreateOutsourcingOrderDto) {
    return this.outsourcingService.create(createDto);
  }

  @Get()
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'List all outsourcing orders' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findAll() {
    return this.outsourcingService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Get outsourcing order by ID' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  findOne(@Param('id') id: string) {
    return this.outsourcingService.findOne(id);
  }

  @Patch(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Update outsourcing order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  update(@Param('id') id: string, @Body() updateDto: UpdateOutsourcingOrderDto) {
    return this.outsourcingService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles({ roles: ['user', 'admin'] })
  @ApiOperation({ summary: 'Delete outsourcing order' })
  @ApiHeader({ name: 'x-tenant-id', required: true })
  remove(@Param('id') id: string) {
    return this.outsourcingService.remove(id);
  }
}
