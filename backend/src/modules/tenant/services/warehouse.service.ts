import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateWarehouseDto {
  code: string;
  name: string;
  location?: string;
  manager?: string;
  status?: string;
}

export class UpdateWarehouseDto {
  name?: string;
  location?: string;
  manager?: string;
  status?: string;
}

@Injectable()
export class WarehouseService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateWarehouseDto) {
    return this.prisma.tenantClient.warehouse.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.tenantClient.warehouse.findMany();
  }

  async findOne(id: string) {
    const warehouse = await this.prisma.tenantClient.warehouse.findUnique({
      where: { id },
    });
    if (!warehouse) {
      throw new NotFoundException(`Warehouse with ID ${id} not found`);
    }
    return warehouse;
  }

  async update(id: string, data: UpdateWarehouseDto) {
    return this.prisma.tenantClient.warehouse.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.warehouse.delete({
      where: { id },
    });
  }
}
