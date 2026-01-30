import { PrismaClient, GoodsReceipt, GoodsReceiptItem, GoodsReceiptStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateGoodsReceiptData {
  purchaseOrderId: string;
  receivedBy: string;
  receivedDate?: Date;
  notes?: string;
  tenantId: string;
}

export interface UpdateGoodsReceiptData {
  notes?: string;
  status?: GoodsReceiptStatus;
}

export interface CreateGoodsReceiptItemData {
  goodsReceiptId: string;
  purchaseItemId: string;
  quantity: number;
  notes?: string;
}

export interface UpdateGoodsReceiptItemData {
  quantity?: number;
  notes?: string;
}

export class GoodsReceiptService {
  /**
   * Create a new goods receipt
   */
  async createGoodsReceipt(data: CreateGoodsReceiptData): Promise<GoodsReceipt> {
    // Verify purchase order exists and belongs to tenant
    const purchaseOrder = await prisma.purchaseOrder.findFirst({
      where: {
        id: data.purchaseOrderId,
        tenantId: data.tenantId,
      },
    });

    if (!purchaseOrder) {
      throw new Error('Purchase order not found or does not belong to tenant');
    }

    // Verify user exists and belongs to tenant
    const user = await prisma.user.findFirst({
      where: {
        id: data.receivedBy,
        tenantId: data.tenantId,
      },
    });

    if (!user) {
      throw new Error('User not found or does not belong to tenant');
    }

    // Generate a receipt number
    const receiptNumber = `GR-${Date.now()}`;

    return prisma.goodsReceipt.create({
      data: {
        receiptNumber,
        purchaseOrderId: data.purchaseOrderId,
        receivedBy: data.receivedBy,
        receivedDate: data.receivedDate || new Date(),
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get goods receipt by ID
   */
  async getGoodsReceiptById(id: string): Promise<GoodsReceipt | null> {
    return prisma.goodsReceipt.findUnique({
      where: { id },
      include: {
        purchaseOrder: {
          include: {
            supplier: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            items: {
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
          },
        },
        receivedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        items: {
          include: {
            purchaseItem: {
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
          },
        },
      },
    });
  }

  /**
   * Get goods receipts by tenant
   */
  async getGoodsReceiptsByTenant(tenantId: string, status?: GoodsReceiptStatus): Promise<GoodsReceipt[]> {
    return prisma.goodsReceipt.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        purchaseOrder: {
          include: {
            supplier: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
        receivedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        receivedDate: 'desc',
      },
    });
  }

  /**
   * Get goods receipts by purchase order
   */
  async getGoodsReceiptsByPurchaseOrder(purchaseOrderId: string): Promise<GoodsReceipt[]> {
    return prisma.goodsReceipt.findMany({
      where: { purchaseOrderId },
      include: {
        receivedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        items: true,
      },
      orderBy: {
        receivedDate: 'desc',
      },
    });
  }

  /**
   * Update goods receipt
   */
  async updateGoodsReceipt(id: string, data: UpdateGoodsReceiptData): Promise<GoodsReceipt> {
    return prisma.goodsReceipt.update({
      where: { id },
      data,
    });
  }

  /**
   * Create a new goods receipt item
   */
  async createGoodsReceiptItem(data: CreateGoodsReceiptItemData): Promise<GoodsReceiptItem> {
    // Verify goods receipt exists and belongs to tenant
    const receipt = await prisma.goodsReceipt.findFirst({
      where: {
        id: data.goodsReceiptId,
        tenantId: await this.getGoodsReceiptTenantId(data.goodsReceiptId),
      },
    });

    if (!receipt) {
      throw new Error('Goods receipt not found or does not belong to tenant');
    }

    // Verify purchase item exists and belongs to the same tenant
    const purchaseItem = await prisma.purchaseItem.findFirst({
      where: {
        id: data.purchaseItemId,
        purchaseOrder: {
          tenantId: receipt.tenantId,
        },
      },
    });

    if (!purchaseItem) {
      throw new Error('Purchase item not found or does not belong to tenant');
    }

    // Validate quantity doesn't exceed ordered quantity
    const totalReceived = await this.getTotalReceivedQuantityForPurchaseItem(data.purchaseItemId);
    const orderedQuantity = purchaseItem.quantity;
    const newTotal = totalReceived + data.quantity;

    if (newTotal > orderedQuantity) {
      throw new Error(`Quantity exceeds ordered amount. Ordered: ${orderedQuantity}, Already received: ${totalReceived}, Attempting to receive: ${data.quantity}`);
    }

    const receiptItem = await prisma.goodsReceiptItem.create({
      data: {
        goodsReceiptId: data.goodsReceiptId,
        purchaseItemId: data.purchaseItemId,
        quantity: data.quantity,
        notes: data.notes,
      },
    });

    // Update purchase item quantities
    await this.updatePurchaseItemQuantities(data.purchaseItemId);

    // Update purchase order status
    await this.updatePurchaseOrderStatus(purchaseItem.purchaseOrderId);

    return receiptItem;
  }

  /**
   * Get goods receipt item by ID
   */
  async getGoodsReceiptItemById(id: string): Promise<GoodsReceiptItem | null> {
    return prisma.goodsReceiptItem.findUnique({
      where: { id },
      include: {
        goodsReceipt: true,
        purchaseItem: {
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
      },
    });
  }

  /**
   * Update goods receipt item
   */
  async updateGoodsReceiptItem(id: string, data: UpdateGoodsReceiptItemData): Promise<GoodsReceiptItem> {
    const receiptItem = await prisma.goodsReceiptItem.findUnique({
      where: { id },
    });

    if (!receiptItem) {
      throw new Error('Goods receipt item not found');
    }

    const updatedItem = await prisma.goodsReceiptItem.update({
      where: { id },
      data: {
        ...(typeof data.quantity !== 'undefined' && { quantity: data.quantity }),
        ...(data.notes && { notes: data.notes }),
      },
    });

    // Update purchase item quantities
    await this.updatePurchaseItemQuantities(receiptItem.purchaseItemId);

    // Update purchase order status
    await this.updatePurchaseOrderStatusForItem(receiptItem.purchaseItemId);

    return updatedItem;
  }

  /**
   * Delete goods receipt item
   */
  async deleteGoodsReceiptItem(id: string): Promise<GoodsReceiptItem> {
    const receiptItem = await prisma.goodsReceiptItem.findUnique({
      where: { id },
    });

    if (!receiptItem) {
      throw new Error('Goods receipt item not found');
    }

    const deletedItem = await prisma.goodsReceiptItem.delete({
      where: { id },
    });

    // Update purchase item quantities
    await this.updatePurchaseItemQuantities(receiptItem.purchaseItemId);

    // Update purchase order status
    await this.updatePurchaseOrderStatusForItem(receiptItem.purchaseItemId);

    return deletedItem;
  }

  /**
   * Update purchase item quantities based on received quantities
   */
  private async updatePurchaseItemQuantities(purchaseItemId: string): Promise<void> {
    const receivedItems = await prisma.goodsReceiptItem.findMany({
      where: {
        purchaseItem: {
          id: purchaseItemId,
        },
      },
    });

    const totalReceived = receivedItems.reduce((sum, item) => sum + item.quantity, 0);

    const purchaseItem = await prisma.purchaseItem.findUnique({
      where: { id: purchaseItemId },
    });

    if (purchaseItem) {
      const pendingQty = Math.max(0, purchaseItem.quantity - totalReceived);

      await prisma.purchaseItem.update({
        where: { id: purchaseItemId },
        data: {
          receivedQty: totalReceived,
          pendingQty,
        },
      });
    }
  }

  /**
   * Update purchase order status based on item quantities
   */
  private async updatePurchaseOrderStatus(purchaseOrderId: string): Promise<void> {
    const order = await prisma.purchaseOrder.findUnique({
      where: { id: purchaseOrderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      return;
    }

    // Check if all items have been fully received
    const allReceived = order.items.every(item => item.receivedQty >= item.quantity);

    let newStatus: PurchaseOrderStatus;
    if (allReceived) {
      newStatus = PurchaseOrderStatus.COMPLETED;
    } else if (order.items.some(item => item.receivedQty > 0)) {
      newStatus = PurchaseOrderStatus.PARTIAL_RECEIPT;
    } else {
      newStatus = PurchaseOrderStatus.CONFIRMED; // or whatever the previous status was
    }

    await prisma.purchaseOrder.update({
      where: { id: purchaseOrderId },
      data: {
        status: newStatus,
      },
    });
  }

  /**
   * Update purchase order status for a specific item
   */
  private async updatePurchaseOrderStatusForItem(purchaseItemId: string): Promise<void> {
    const purchaseItem = await prisma.purchaseItem.findUnique({
      where: { id: purchaseItemId },
      include: {
        purchaseOrder: true,
      },
    });

    if (purchaseItem) {
      await this.updatePurchaseOrderStatus(purchaseItem.purchaseOrderId);
    }
  }

  /**
   * Get total received quantity for a purchase item
   */
  private async getTotalReceivedQuantityForPurchaseItem(purchaseItemId: string): Promise<number> {
    const receivedItems = await prisma.goodsReceiptItem.findMany({
      where: {
        purchaseItem: {
          id: purchaseItemId,
        },
      },
    });

    return receivedItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  /**
   * Helper method to get tenant ID for a goods receipt
   */
  private async getGoodsReceiptTenantId(goodsReceiptId: string): Promise<string> {
    const receipt = await prisma.goodsReceipt.findUnique({
      where: { id: goodsReceiptId },
      select: { tenantId: true },
    });

    if (!receipt) {
      throw new Error('Goods receipt not found');
    }

    return receipt.tenantId;
  }
}