import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreatePurchaseOrderDto {
  code?: string;
  supplierId: string;
  expectedDeliveryDate?: string;
  notes?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    notes?: string;
  }[];
}

export class UpdatePurchaseOrderDto {
  status?: string;
  notes?: string;
  expectedDeliveryDate?: string;
}

@Injectable()
export class PurchaseService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePurchaseOrderDto) {
    const totalAmount = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    
    return this.prisma.tenantClient.purchaseOrder.create({
      data: {
        code: data.code || `PO-${Date.now()}`,
        supplierId: data.supplierId,
        expectedDeliveryDate: data.expectedDeliveryDate,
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
    return this.prisma.tenantClient.purchaseOrder.findMany({
      include: {
        supplier: true,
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
    const order = await this.prisma.tenantClient.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        items: {
          include: {
            product: true
          }
        }
      },
    });
    if (!order) {
      throw new NotFoundException(`Purchase Order with ID ${id} not found`);
    }
    return order;
  }

  async update(id: string, data: UpdatePurchaseOrderDto) {
    return this.prisma.tenantClient.purchaseOrder.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    // Only DRAFT can be deleted usually, but for simplicity:
    return this.prisma.tenantClient.purchaseOrder.delete({
      where: { id },
    });
  }
}
