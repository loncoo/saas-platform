import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateSalesOrderDto {
  code?: string;
  customerId: string;
  deliveryDate?: string;
  notes?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    notes?: string;
  }[];
}

export class UpdateSalesOrderDto {
  status?: string;
  notes?: string;
  deliveryDate?: string;
}

@Injectable()
export class SalesService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateSalesOrderDto) {
    const totalAmount = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    
    return this.prisma.tenantClient.salesOrder.create({
      data: {
        code: data.code || `SO-${Date.now()}`,
        customerId: data.customerId,
        deliveryDate: data.deliveryDate,
        notes: data.notes,
        totalAmount,
        items: {
          create: data.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.quantity * item.unitPrice,
            notes: item.notes,
          })),
        },
      },
      include: {
        items: true,
      }
    });
  }

  async findAll() {
    return this.prisma.tenantClient.salesOrder.findMany({
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async findOne(id: string) {
    const order = await this.prisma.tenantClient.salesOrder.findUnique({
      where: { id },
      include: {
        customer: true,
        items: {
          include: {
            product: true
          }
        }
      },
    });
    if (!order) {
      throw new NotFoundException(`Sales Order with ID ${id} not found`);
    }
    return order;
  }

  async update(id: string, data: UpdateSalesOrderDto) {
    return this.prisma.tenantClient.salesOrder.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.salesOrder.delete({
      where: { id },
    });
  }
}
