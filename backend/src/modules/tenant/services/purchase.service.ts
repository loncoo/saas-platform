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

  async updateStatus(id: string, status: string) {
    const order = await this.findOne(id);
    
    // If status is RECEIVED, trigger inventory IN
    if (status === 'RECEIVED' && order.status !== 'RECEIVED') {
        return this.receiveOrder(order);
    }

    return this.prisma.tenantClient.purchaseOrder.update({
      where: { id },
      data: { status }
    });
  }

  private async receiveOrder(order: any) {
      return this.prisma.tenantClient.$transaction(async (tx) => {
          // 1. Find default warehouse
          const warehouse = await tx.warehouse.findFirst({ where: { status: 'ACTIVE' } });
          if (!warehouse) {
              throw new NotFoundException('No active warehouse found for receipt');
          }

          // 2. Process each item
          for (const item of order.items) {
              // Create Stock Transaction
              await tx.stockTransaction.create({
                  data: {
                      code: `TRX-IN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                      type: 'IN', // Purchase Receipt
                      warehouseId: warehouse.id,
                      productId: item.productId,
                      quantity: item.quantity,
                      referenceNo: order.code,
                      notes: 'Purchase Order Receipt',
                  }
              });

              // Update Inventory
              const inventory = await tx.inventory.findUnique({
                  where: {
                      warehouseId_productId: {
                          warehouseId: warehouse.id,
                          productId: item.productId
                      }
                  }
              });

              if (inventory) {
                  await tx.inventory.update({
                      where: { id: inventory.id },
                      data: { quantity: { increment: Number(item.quantity) } }
                  });
              } else {
                  await tx.inventory.create({
                      data: {
                          warehouseId: warehouse.id,
                          productId: item.productId,
                          quantity: Number(item.quantity)
                      }
                  });
              }
              
              // Update PO Item received quantity
              await tx.purchaseOrderItem.update({
                  where: { id: item.id },
                  data: { receivedQuantity: item.quantity } // Assume full receipt for MVP
              });
          }

          // 3. Update PO Status
          return tx.purchaseOrder.update({
              where: { id: order.id },
              data: { status: 'RECEIVED' }
          });
      });
  }

  async remove(id: string) {
    // Only DRAFT can be deleted usually, but for simplicity:
    return this.prisma.tenantClient.purchaseOrder.delete({
      where: { id },
    });
  }
}
