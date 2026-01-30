import { PrismaClient, InventoryItem, InventoryStatus, TransactionType, TransactionStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateInventoryItemData {
  productId: string;
  locationId: string;
  warehouseId: string;
  lotNumber?: string;
  serialNumber?: string;
  quantity: number;
  unitCost: number;
  minStockLevel?: number;
  maxStockLevel?: number;
  manufacturedDate?: Date;
  expiryDate?: Date;
  notes?: string;
  tenantId: string;
}

export interface UpdateInventoryItemData {
  lotNumber?: string;
  serialNumber?: string;
  quantity?: number;
  unitCost?: number;
  minStockLevel?: number;
  maxStockLevel?: number;
  manufacturedDate?: Date;
  expiryDate?: Date;
  status?: InventoryStatus;
  notes?: string;
}

export class InventoryItemService {
  /**
   * Create a new inventory item
   */
  async createInventoryItem(data: CreateInventoryItemData): Promise<InventoryItem> {
    // Verify product exists and belongs to tenant
    const product = await prisma.product.findFirst({
      where: {
        id: data.productId,
        tenantId: data.tenantId,
      },
    });

    if (!product) {
      throw new Error('Product not found or does not belong to tenant');
    }

    // Verify location exists and belongs to tenant
    const location = await prisma.location.findFirst({
      where: {
        id: data.locationId,
        tenantId: data.tenantId,
      },
    });

    if (!location) {
      throw new Error('Location not found or does not belong to tenant');
    }

    // Verify warehouse exists and belongs to tenant
    const warehouse = await prisma.warehouse.findFirst({
      where: {
        id: data.warehouseId,
        tenantId: data.tenantId,
      },
    });

    if (!warehouse) {
      throw new Error('Warehouse not found or does not belong to tenant');
    }

    // Calculate total value
    const totalValue = data.quantity * data.unitCost;

    return prisma.inventoryItem.create({
      data: {
        productId: data.productId,
        locationId: data.locationId,
        warehouseId: data.warehouseId,
        lotNumber: data.lotNumber,
        serialNumber: data.serialNumber,
        quantity: data.quantity,
        unitCost: data.unitCost,
        totalValue,
        minStockLevel: data.minStockLevel || 0,
        maxStockLevel: data.maxStockLevel || 999999,
        manufacturedDate: data.manufacturedDate,
        expiryDate: data.expiryDate,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get inventory item by ID
   */
  async getInventoryItemById(id: string): Promise<InventoryItem | null> {
    return prisma.inventoryItem.findUnique({
      where: { id },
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
    });
  }

  /**
   * Get inventory items by product
   */
  async getInventoryItemsByProduct(productId: string): Promise<InventoryItem[]> {
    return prisma.inventoryItem.findMany({
      where: { productId },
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
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Get inventory items by location
   */
  async getInventoryItemsByLocation(locationId: string): Promise<InventoryItem[]> {
    return prisma.inventoryItem.findMany({
      where: { locationId },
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
      orderBy: {
        product: {
          name: 'asc',
        },
      },
    });
  }

  /**
   * Get inventory items by warehouse
   */
  async getInventoryItemsByWarehouse(warehouseId: string): Promise<InventoryItem[]> {
    return prisma.inventoryItem.findMany({
      where: { warehouseId },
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
      orderBy: {
        product: {
          name: 'asc',
        },
      },
    });
  }

  /**
   * Get inventory items by tenant
   */
  async getInventoryItemsByTenant(tenantId: string, status?: InventoryStatus): Promise<InventoryItem[]> {
    return prisma.inventoryItem.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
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
      orderBy: {
        product: {
          name: 'asc',
        },
      },
    });
  }

  /**
   * Update inventory item
   */
  async updateInventoryItem(id: string, data: UpdateInventoryItemData): Promise<InventoryItem> {
    const inventoryItem = await prisma.inventoryItem.findUnique({
      where: { id },
    });

    if (!inventoryItem) {
      throw new Error('Inventory item not found');
    }

    // If quantity is being updated, recalculate total value
    let totalValue = inventoryItem.totalValue;
    if (typeof data.quantity !== 'undefined' && typeof data.unitCost !== 'undefined') {
      totalValue = data.quantity * data.unitCost;
    } else if (typeof data.quantity !== 'undefined') {
      totalValue = data.quantity * inventoryItem.unitCost;
    } else if (typeof data.unitCost !== 'undefined') {
      totalValue = inventoryItem.quantity * data.unitCost;
    }

    return prisma.inventoryItem.update({
      where: { id },
      data: {
        ...(data.lotNumber && { lotNumber: data.lotNumber }),
        ...(data.serialNumber && { serialNumber: data.serialNumber }),
        ...(typeof data.quantity !== 'undefined' && { quantity: data.quantity }),
        ...(typeof data.unitCost !== 'undefined' && { unitCost: data.unitCost }),
        totalValue,
        ...(typeof data.minStockLevel !== 'undefined' && { minStockLevel: data.minStockLevel }),
        ...(typeof data.maxStockLevel !== 'undefined' && { maxStockLevel: data.maxStockLevel }),
        ...(data.manufacturedDate && { manufacturedDate: data.manufacturedDate }),
        ...(data.expiryDate && { expiryDate: data.expiryDate }),
        ...(data.status && { status: data.status }),
        ...(data.notes && { notes: data.notes }),
      },
    });
  }

  /**
   * Adjust inventory quantity
   */
  async adjustInventory(id: string, adjustment: number, reason: string, processedBy: string, tenantId: string): Promise<InventoryItem> {
    const inventoryItem = await prisma.inventoryItem.findUnique({
      where: { id },
    });

    if (!inventoryItem) {
      throw new Error('Inventory item not found');
    }

    // Verify item belongs to tenant
    if (inventoryItem.tenantId !== tenantId) {
      throw new Error('Inventory item does not belong to tenant');
    }

    // Calculate new quantity
    const newQuantity = inventoryItem.quantity + adjustment;

    // Update inventory item
    const updatedItem = await prisma.inventoryItem.update({
      where: { id },
      data: {
        quantity: newQuantity,
        totalValue: newQuantity * inventoryItem.unitCost,
      },
    });

    // Create transaction record
    await prisma.inventoryTransaction.create({
      data: {
        inventoryItemId: id,
        transactionType: TransactionType.ADJUSTMENT,
        quantity: Math.abs(adjustment),
        unitCost: inventoryItem.unitCost,
        totalValue: Math.abs(adjustment) * inventoryItem.unitCost,
        referenceType: 'STOCK_ADJUSTMENT',
        referenceId: reason,
        notes: reason,
        processedBy,
        tenantId,
      },
    });

    return updatedItem;
  }
}