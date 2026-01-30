import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateCustomerDto {
  code: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export class UpdateCustomerDto {
  name?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
}

@Injectable()
export class CustomerService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateCustomerDto) {
    return this.prisma.tenantClient.customer.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.tenantClient.customer.findMany();
  }

  async findOne(id: string) {
    const customer = await this.prisma.tenantClient.customer.findUnique({
      where: { id },
    });
    if (!customer) {
      throw new NotFoundException(`Customer with ID ${id} not found`);
    }
    return customer;
  }

  async update(id: string, data: UpdateCustomerDto) {
    return this.prisma.tenantClient.customer.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.customer.delete({
      where: { id },
    });
  }
}
