import { PrismaClient, PurchaseOrder, PurchaseItem, PurchaseOrderStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreatePurchaseOrderData {
  orderNumber: string;
  supplierId: string;
  priority?: Priority;
  orderDate?: Date;
  requiredDate?: Date;
  subtotal?: number;
  taxAmount?: number;
  totalAmount?: number;
  currency?: string;
  notes?: string;
  terms?: string;
  tenantId: string;
}

export interface UpdatePurchaseOrderData {
  priority?: Priority;
  requiredDate?: Date;
  shippedDate?: Date;
  deliveredDate?: Date;
  notes?: string;
  terms?: string;
  status?: PurchaseOrderStatus;
}

export interface CreatePurchaseItemData {
  purchaseOrderId: string;
  productId: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface UpdatePurchaseItemData {
  description?: string;
  quantity?: number;
  unitPrice?: number;
  notes?: string;
}

export class PurchaseOrderService {
  /**
   * Create a new purchase order
   */
  async createPurchaseOrder(data: CreatePurchaseOrderData): Promise<PurchaseOrder> {
    // Check if order number is unique
    const existingOrder = await prisma.purchaseOrder.findUnique({
      where: { orderNumber: data.orderNumber },
    });

    if (existingOrder) {
      throw new Error('Purchase order number already exists');
    }

    // Verify supplier exists and belongs to tenant
    const supplier = await prisma.supplier.findFirst({
      where: {
        id: data.supplierId,
        tenantId: data.tenantId,
      },
    });

    if (!supplier) {
      throw new Error('Supplier not found or does not belong to tenant');
    }

    return prisma.purchaseOrder.create({
      data: {
        orderNumber: data.orderNumber,
        supplierId: data.supplierId,
        priority: data.priority || Priority.MEDIUM,
        orderDate: data.orderDate || new Date(),
        requiredDate: data.requiredDate,
        subtotal: data.subtotal || 0,
        taxAmount: data.taxAmount || 0,
        totalAmount: data.totalAmount || 0,
        currency: data.currency || 'USD',
        notes: data.notes,
        terms: data.terms,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get purchase order by ID
   */
  async getPurchaseOrderById(id: string): Promise<PurchaseOrder | null> {
    return prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: {
          select: {
            id: true,
            name: true,
            code: true,
            contactPerson: true,
            contactPhone: true,
            contactEmail: true,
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
    });
  }

  /**
   * Get purchase orders by tenant
   */
  async getPurchaseOrdersByTenant(tenantId: string, status?: PurchaseOrderStatus): Promise<PurchaseOrder[]> {
    return prisma.purchaseOrder.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        supplier: {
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
   * Update purchase order
   */
  async updatePurchaseOrder(id: string, data: UpdatePurchaseOrderData): Promise<PurchaseOrder> {
    return prisma.purchaseOrder.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete purchase order (soft delete by changing status)
   */
  async deletePurchaseOrder(id: string): Promise<PurchaseOrder> {
    return prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: PurchaseOrderStatus.CANCELLED,
      },
    });
  }

  /**
   * Create a new purchase item
   */
  async createPurchaseItem(data: CreatePurchaseItemData): Promise<PurchaseItem> {
    // Verify purchase order exists and belongs to tenant
    const order = await prisma.purchaseOrder.findFirst({
      where: {
        id: data.purchaseOrderId,
        tenantId: await this.getPurchaseOrderTenantId(data.purchaseOrderId),
      },
    });

    if (!order) {
      throw new Error('Purchase order not found or does not belong to tenant');
    }

    // Verify product exists and belongs to tenant
    const product = await prisma.product.findFirst({
      where: {
        id: data.productId,
        tenantId: order.tenantId,
      },
    });

    if (!product) {
      throw new Error('Product not found or does not belong to tenant');
    }

    const totalPrice = data.quantity * data.unitPrice;

    const purchaseItem = await prisma.purchaseItem.create({
      data: {
        purchaseOrderId: data.purchaseOrderId,
        productId: data.productId,
        description: data.description,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalPrice,
        notes: data.notes,
      },
    });

    // Update order totals
    await this.updatePurchaseOrderTotals(data.purchaseOrderId);

    return purchaseItem;
  }

  /**
   * Get purchase item by ID
   */
  async getPurchaseItemById(id: string): Promise<PurchaseItem | null> {
    return prisma.purchaseItem.findUnique({
      where: { id },
      include: {
        purchaseOrder: true,
        product: {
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
   * Update purchase item
   */
  async updatePurchaseItem(id: string, data: UpdatePurchaseItemData): Promise<PurchaseItem> {
    const purchaseItem = await prisma.purchaseItem.findUnique({
      where: { id },
    });

    if (!purchaseItem) {
      throw new Error('Purchase item not found');
    }

    const quantity = data.quantity ?? purchaseItem.quantity;
    const unitPrice = data.unitPrice ?? purchaseItem.unitPrice;
    const totalPrice = quantity * unitPrice;

    const updatedItem = await prisma.purchaseItem.update({
      where: { id },
      data: {
        ...(data.description && { description: data.description }),
        ...(typeof data.quantity !== 'undefined' && { quantity: data.quantity }),
        ...(typeof data.unitPrice !== 'undefined' && { unitPrice: data.unitPrice }),
        totalPrice,
        ...(data.notes && { notes: data.notes }),
      },
    });

    // Update order totals
    await this.updatePurchaseOrderTotals(purchaseItem.purchaseOrderId);

    return updatedItem;
  }

  /**
   * Delete purchase item
   */
  async deletePurchaseItem(id: string): Promise<PurchaseItem> {
    const purchaseItem = await prisma.purchaseItem.findUnique({
      where: { id },
    });

    if (!purchaseItem) {
      throw new Error('Purchase item not found');
    }

    const deletedItem = await prisma.purchaseItem.delete({
      where: { id },
    });

    // Update order totals
    await this.updatePurchaseOrderTotals(purchaseItem.purchaseOrderId);

    return deletedItem;
  }

  /**
   * Update purchase order totals based on items
   */
  private async updatePurchaseOrderTotals(purchaseOrderId: string): Promise<void> {
    const items = await prisma.purchaseItem.findMany({
      where: { purchaseOrderId },
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const taxAmount = subtotal * 0.1; // Assuming 10% tax rate
    const totalAmount = subtotal + taxAmount;

    await prisma.purchaseOrder.update({
      where: { id: purchaseOrderId },
      data: {
        subtotal,
        taxAmount,
        totalAmount,
      },
    });
  }

  /**
   * Confirm purchase order
   */
  async confirmPurchaseOrder(id: string): Promise<PurchaseOrder> {
    return prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: PurchaseOrderStatus.CONFIRMED,
      },
    });
  }

  /**
   * Receive purchase order (partial or full)
   */
  async receivePurchaseOrder(id: string): Promise<PurchaseOrder> {
    const order = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!order) {
      throw new Error('Purchase order not found');
    }

    // Check if all items have been fully received
    const allReceived = order.items.every(item => item.receivedQty >= item.quantity);

    const newStatus = allReceived ? PurchaseOrderStatus.COMPLETED : PurchaseOrderStatus.PARTIAL_RECEIPT;

    return prisma.purchaseOrder.update({
      where: { id },
      data: {
        status: newStatus,
      },
    });
  }

  /**
   * Helper method to get tenant ID for a purchase order
   */
  private async getPurchaseOrderTenantId(purchaseOrderId: string): Promise<string> {
    const order = await prisma.purchaseOrder.findUnique({
      where: { id: purchaseOrderId },
      select: { tenantId: true },
    });

    if (!order) {
      throw new Error('Purchase order not found');
    }

    return order.tenantId;
  }
}