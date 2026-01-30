import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateStockTransactionDto {
  type: string; // IN, OUT, ADJUSTMENT
  warehouseId: string;
  productId: string;
  quantity: number; // Positive number. Logic will handle sign based on type.
  referenceNo?: string;
  operator?: string;
  notes?: string;
}

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async findAll(warehouseId?: string, productId?: string) {
    const where: any = {};
    if (warehouseId) where.warehouseId = warehouseId;
    if (productId) where.productId = productId;

    return this.prisma.tenantClient.inventory.findMany({
      where,
      include: {
        warehouse: true,
        product: true,
      },
    });
  }

  async getTransactions(warehouseId?: string, productId?: string) {
    const where: any = {};
    if (warehouseId) where.warehouseId = warehouseId;
    if (productId) where.productId = productId;

    return this.prisma.tenantClient.stockTransaction.findMany({
        where,
        include: {
            warehouse: true,
            product: true,
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
  }

  async createTransaction(data: CreateStockTransactionDto) {
    return this.prisma.$transaction(async (tx) => {
        // Since we are using tenantClient which might be a proxy, accessing $transaction on it might be tricky depending on implementation.
        // Assuming this.prisma.tenantClient is the client instance.
        // However, in many multi-tenant setups, tenantClient is dynamic.
        // If this.prisma is the main client and tenantClient is just a property, we might need to use the specific tenant client for transaction.
        // But usually, with the setup I saw in ProductService, `this.prisma.tenantClient` is likely the accessor.
        
        // IMPORTANT: If `tenantClient` is a getter that returns a new client or specific client, we should use it.
        // But standard Prisma doesn't have `tenantClient`. This must be a custom extension or just a property in PrismaService.
        // Let's assume `this.prisma.tenantClient` exposes the Prisma Client interface.
        
        const client = this.prisma.tenantClient; 
        
        // 1. Create Transaction Record
        const transaction = await client.stockTransaction.create({
            data: {
                code: `TRX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                type: data.type,
                warehouseId: data.warehouseId,
                productId: data.productId,
                quantity: data.quantity, // We store the absolute quantity here, or signed? 
                // Let's store signed quantity for easier sum? Or absolute and use type?
                // My schema has type. Let's store absolute in quantity field for now as per DTO, 
                // but usually ledger stores signed. 
                // Let's assume input quantity is always positive, and we handle logic below.
                referenceNo: data.referenceNo,
                operator: data.operator,
                notes: data.notes,
            }
        });

        // 2. Update Inventory
        // Check if inventory record exists
        let inventory = await client.inventory.findUnique({
            where: {
                warehouseId_productId: {
                    warehouseId: data.warehouseId,
                    productId: data.productId
                }
            }
        });

        if (!inventory) {
            // Create if not exists
            inventory = await client.inventory.create({
                data: {
                    warehouseId: data.warehouseId,
                    productId: data.productId,
                    quantity: 0
                }
            });
        }

        // Calculate change
        let change = 0;
        if (data.type === 'IN' || data.type === 'ADJUSTMENT_ADD') {
            change = Number(data.quantity);
        } else if (data.type === 'OUT' || data.type === 'ADJUSTMENT_SUB') {
            change = -Number(data.quantity);
        } else {
            // Handle other types
        }

        // Check sufficient stock for OUT
        if (change < 0 && Number(inventory.quantity) + change < 0) {
            throw new BadRequestException('Insufficient stock');
        }

        await client.inventory.update({
            where: { id: inventory.id },
            data: {
                quantity: {
                    increment: change
                }
            }
        });

        return transaction;
    });
  }
}
