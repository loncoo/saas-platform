import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateSupplierDto {
  code: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  type?: string;
  status?: string;
}

export class UpdateSupplierDto {
  name?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  type?: string;
  status?: string;
}

@Injectable()
export class SupplierService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateSupplierDto) {
    return this.prisma.tenantClient.supplier.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.tenantClient.supplier.findMany();
  }

  async findOne(id: string) {
    const supplier = await this.prisma.tenantClient.supplier.findUnique({
      where: { id },
    });
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID ${id} not found`);
    }
    return supplier;
  }

  async update(id: string, data: UpdateSupplierDto) {
    return this.prisma.tenantClient.supplier.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.supplier.delete({
      where: { id },
    });
  }
}
