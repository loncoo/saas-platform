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

  async updateStatus(id: string, status: string) {
    const order = await this.findOne(id);
    
    // If status is SHIPPED, trigger inventory OUT
    if (status === 'SHIPPED' && order.status !== 'SHIPPED') {
        return this.shipOrder(order);
    }

    return this.prisma.tenantClient.salesOrder.update({
      where: { id },
      data: { status }
    });
  }

  private async shipOrder(order: any) {
      return this.prisma.tenantClient.$transaction(async (tx) => {
          // 1. Find default warehouse
          const warehouse = await tx.warehouse.findFirst({ where: { status: 'ACTIVE' } });
          if (!warehouse) {
              throw new NotFoundException('No active warehouse found for shipment');
          }

          // 2. Process each item
          for (const item of order.items) {
              // Check Stock first
              const inventory = await tx.inventory.findUnique({
                  where: {
                      warehouseId_productId: {
                          warehouseId: warehouse.id,
                          productId: item.productId
                      }
                  }
              });

              if (!inventory || Number(inventory.quantity) < Number(item.quantity)) {
                  throw new Error(`Insufficient stock for product ${item.product.code}`);
              }

              // Create Stock Transaction
              await tx.stockTransaction.create({
                  data: {
                      code: `TRX-OUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                      type: 'OUT', // Sales Shipment
                      warehouseId: warehouse.id,
                      productId: item.productId,
                      quantity: item.quantity,
                      referenceNo: order.code,
                      notes: 'Sales Order Shipment',
                  }
              });

              // Update Inventory
              await tx.inventory.update({
                  where: { id: inventory.id },
                  data: { quantity: { decrement: Number(item.quantity) } }
              });
          }

          // 3. Update SO Status
          return tx.salesOrder.update({
              where: { id: order.id },
              data: { status: 'SHIPPED' }
          });
      });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.salesOrder.delete({
      where: { id },
    });
  }
}
