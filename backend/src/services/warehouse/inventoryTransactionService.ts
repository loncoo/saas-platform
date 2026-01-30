import { PrismaClient, InventoryTransaction, TransactionType, TransactionStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateInventoryTransactionData {
  inventoryItemId: string;
  transactionType: TransactionType;
  quantity: number;
  unitCost?: number;
  referenceType?: string;
  referenceId?: string;
  fromLocationId?: string;
  toLocationId?: string;
  notes?: string;
  processedBy: string;
  tenantId: string;
}

export interface UpdateInventoryTransactionData {
  status?: TransactionStatus;
  notes?: string;
}

export class InventoryTransactionService {
  /**
   * Create a new inventory transaction
   */
  async createInventoryTransaction(data: CreateInventoryTransactionData): Promise<InventoryTransaction> {
    // Verify inventory item exists and belongs to tenant
    const inventoryItem = await prisma.inventoryItem.findFirst({
      where: {
        id: data.inventoryItemId,
        tenantId: data.tenantId,
      },
    });

    if (!inventoryItem) {
      throw new Error('Inventory item not found or does not belong to tenant');
    }

    // Verify user exists and belongs to tenant
    const user = await prisma.user.findFirst({
      where: {
        id: data.processedBy,
        tenantId: data.tenantId,
      },
    });

    if (!user) {
      throw new Error('User not found or does not belong to tenant');
    }

    // Verify from location exists and belongs to tenant (if provided)
    if (data.fromLocationId) {
      const fromLocation = await prisma.location.findFirst({
        where: {
          id: data.fromLocationId,
          tenantId: data.tenantId,
        },
      });

      if (!fromLocation) {
        throw new Error('From location not found or does not belong to tenant');
      }
    }

    // Verify to location exists and belongs to tenant (if provided)
    if (data.toLocationId) {
      const toLocation = await prisma.location.findFirst({
        where: {
          id: data.toLocationId,
          tenantId: data.tenantId,
        },
      });

      if (!toLocation) {
        throw new Error('To location not found or does not belong to tenant');
      }
    }

    // Calculate total value
    const unitCost = data.unitCost || inventoryItem.unitCost;
    const totalValue = data.quantity * unitCost;

    return prisma.inventoryTransaction.create({
      data: {
        inventoryItemId: data.inventoryItemId,
        transactionType: data.transactionType,
        quantity: data.quantity,
        unitCost,
        totalValue,
        referenceType: data.referenceType,
        referenceId: data.referenceId,
        fromLocationId: data.fromLocationId,
        toLocationId: data.toLocationId,
        notes: data.notes,
        processedBy: data.processedBy,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get inventory transaction by ID
   */
  async getInventoryTransactionById(id: string): Promise<InventoryTransaction | null> {
    return prisma.inventoryTransaction.findUnique({
      where: { id },
      include: {
        inventoryItem: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            location: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            warehouse: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        fromLocation: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        toLocation: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        processedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Get inventory transactions by inventory item
   */
  async getInventoryTransactionsByItem(inventoryItemId: string): Promise<InventoryTransaction[]> {
    return prisma.inventoryTransaction.findMany({
      where: { inventoryItemId },
      include: {
        inventoryItem: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        processedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        processedAt: 'desc',
      },
    });
  }

  /**
   * Get inventory transactions by tenant
   */
  async getInventoryTransactionsByTenant(tenantId: string, transactionType?: TransactionType, startDate?: Date, endDate?: Date): Promise<InventoryTransaction[]> {
    return prisma.inventoryTransaction.findMany({
      where: {
        tenantId,
        ...(transactionType && { transactionType }),
        ...(startDate && { processedAt: { gte: startDate } }),
        ...(endDate && { processedAt: { lte: endDate } }),
      },
      include: {
        inventoryItem: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            location: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        processedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        processedAt: 'desc',
      },
    });
  }

  /**
   * Update inventory transaction
   */
  async updateInventoryTransaction(id: string, data: UpdateInventoryTransactionData): Promise<InventoryTransaction> {
    return prisma.inventoryTransaction.update({
      where: { id },
      data,
    });
  }

  /**
   * Process inventory transaction (update inventory levels based on transaction)
   */
  async processTransaction(transactionId: string): Promise<InventoryTransaction> {
    const transaction = await prisma.inventoryTransaction.findUnique({
      where: { id: transactionId },
      include: {
        inventoryItem: true,
      },
    });

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    // Update inventory based on transaction type
    const inventoryItem = transaction.inventoryItem;
    let newQuantity = inventoryItem.quantity;

    switch (transaction.transactionType) {
      case TransactionType.IN:
        newQuantity += transaction.quantity;
        break;
      case TransactionType.OUT:
        newQuantity -= transaction.quantity;
        break;
      case TransactionType.ADJUSTMENT:
        // For adjustments, the quantity is already the adjustment amount
        newQuantity += transaction.quantity;
        break;
      case TransactionType.TRANSFER:
        // For transfers, we'll handle this separately as it affects two locations
        // This is a simplified implementation - in a real system, you'd need to handle the destination location
        break;
      case TransactionType.PRODUCTION_CONSUMPTION:
        newQuantity -= transaction.quantity;
        break;
      case TransactionType.PRODUCTION_OUTPUT:
        newQuantity += transaction.quantity;
        break;
      case TransactionType.PURCHASE_RETURN:
        newQuantity -= transaction.quantity;
        break;
      case TransactionType.SALES_RETURN:
        newQuantity += transaction.quantity;
        break;
      default:
        throw new Error(`Unsupported transaction type: ${transaction.transactionType}`);
    }

    // Update the inventory item
    await prisma.inventoryItem.update({
      where: { id: inventoryItem.id },
      data: {
        quantity: newQuantity,
        totalValue: newQuantity * inventoryItem.unitCost,
      },
    });

    // Update transaction status to completed
    return prisma.inventoryTransaction.update({
      where: { id: transactionId },
      data: {
        status: TransactionStatus.COMPLETED,
      },
    });
  }
}