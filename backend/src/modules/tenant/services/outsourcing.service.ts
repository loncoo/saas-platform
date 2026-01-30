import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateOutsourcingOrderDto {
  code: string;
  supplierId: string;
  productId: string;
  quantity: number;
  workOrderId?: string;
  taskId?: string;
  expectedDeliveryDate?: string;
  notes?: string;
}

export class UpdateOutsourcingOrderDto {
  status?: string;
  quantity?: number;
  unitPrice?: number;
  totalCost?: number;
  actualDeliveryDate?: string;
  notes?: string;
}

@Injectable()
export class OutsourcingService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateOutsourcingOrderDto) {
    return this.prisma.tenantClient.outsourcingOrder.create({
      data: {
          ...data,
          quantity: data.quantity, // Decimal handling usually automatic with Prisma
      },
    });
  }

  async findAll() {
    return this.prisma.tenantClient.outsourcingOrder.findMany({
      include: {
        supplier: true,
        product: true,
        workOrder: true,
      },
      orderBy: {
          createdAt: 'desc'
      }
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.tenantClient.outsourcingOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        product: true,
        workOrder: true,
      },
    });
    if (!order) {
      throw new NotFoundException(`Outsourcing Order with ID ${id} not found`);
    }
    return order;
  }

  async update(id: string, data: UpdateOutsourcingOrderDto) {
    return this.prisma.tenantClient.outsourcingOrder.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.outsourcingOrder.delete({
      where: { id },
    });
  }
}
