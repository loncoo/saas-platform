import { PrismaClient, Order, OrderItem, Payment, OrderStatus, PaymentStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateOrderData {
  orderNumber: string;
  customerId: string;
  contractId?: string;
  orderDate?: Date;
  requiredDate?: Date;
  subtotal?: number;
  taxAmount?: number;
  totalAmount?: number;
  currency?: string;
  notes?: string;
  tenantId: string;
}

export interface UpdateOrderData {
  status?: OrderStatus;
  requiredDate?: Date;
  shippedDate?: Date;
  deliveredDate?: Date;
  notes?: string;
}

export interface CreateOrderItemData {
  orderId: string;
  productId: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface UpdateOrderItemData {
  description?: string;
  quantity?: number;
  unitPrice?: number;
  notes?: string;
}

export interface CreatePaymentData {
  orderId: string;
  paymentNumber: string;
  amount: number;
  paymentMethod: string;
  paymentDate?: Date;
  referenceNumber?: string;
  notes?: string;
  tenantId: string;
}

export interface UpdatePaymentData {
  amount?: number;
  paymentMethod?: string;
  paymentDate?: Date;
  status?: PaymentStatus;
  referenceNumber?: string;
  notes?: string;
}

export class OrderService {
  /**
   * Create a new order
   */
  async createOrder(data: CreateOrderData): Promise<Order> {
    // Check if order number is unique
    const existingOrder = await prisma.order.findUnique({
      where: { orderNumber: data.orderNumber },
    });

    if (existingOrder) {
      throw new Error('Order number already exists');
    }

    // Verify customer exists and belongs to tenant
    const customer = await prisma.customer.findFirst({
      where: {
        id: data.customerId,
        tenantId: data.tenantId,
      },
    });

    if (!customer) {
      throw new Error('Customer not found or does not belong to tenant');
    }

    // Verify contract exists and belongs to tenant (if provided)
    if (data.contractId) {
      const contract = await prisma.contract.findFirst({
        where: {
          id: data.contractId,
          tenantId: data.tenantId,
        },
      });

      if (!contract) {
        throw new Error('Contract not found or does not belong to tenant');
      }
    }

    return prisma.order.create({
      data: {
        orderNumber: data.orderNumber,
        customerId: data.customerId,
        contractId: data.contractId,
        orderDate: data.orderDate || new Date(),
        requiredDate: data.requiredDate,
        subtotal: data.subtotal || 0,
        taxAmount: data.taxAmount || 0,
        totalAmount: data.totalAmount || 0,
        currency: data.currency || 'USD',
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get order by ID
   */
  async getOrderById(id: string): Promise<Order | null> {
    return prisma.order.findUnique({
      where: { id },
      include: {
        customer: true,
        contract: true,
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
        payments: true,
      },
    });
  }

  /**
   * Get orders by tenant
   */
  async getOrdersByTenant(tenantId: string, status?: OrderStatus): Promise<Order[]> {
    return prisma.order.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        customer: {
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
   * Update order
   */
  async updateOrder(id: string, data: UpdateOrderData): Promise<Order> {
    return prisma.order.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete order (soft delete by changing status)
   */
  async deleteOrder(id: string): Promise<Order> {
    return prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.CANCELLED,
      },
    });
  }

  /**
   * Create a new order item
   */
  async createOrderItem(data: CreateOrderItemData): Promise<OrderItem> {
    // Verify order exists and belongs to tenant
    const order = await prisma.order.findFirst({
      where: {
        id: data.orderId,
        tenantId: await this.getOrderTenantId(data.orderId),
      },
    });

    if (!order) {
      throw new Error('Order not found or does not belong to tenant');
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

    const orderItem = await prisma.orderItem.create({
      data: {
        orderId: data.orderId,
        productId: data.productId,
        description: data.description,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalPrice,
        notes: data.notes,
      },
    });

    // Update order totals
    await this.updateOrderTotals(data.orderId);

    return orderItem;
  }

  /**
   * Get order item by ID
   */
  async getOrderItemById(id: string): Promise<OrderItem | null> {
    return prisma.orderItem.findUnique({
      where: { id },
      include: {
        order: true,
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
   * Update order item
   */
  async updateOrderItem(id: string, data: UpdateOrderItemData): Promise<OrderItem> {
    const orderItem = await prisma.orderItem.findUnique({
      where: { id },
    });

    if (!orderItem) {
      throw new Error('Order item not found');
    }

    const quantity = data.quantity ?? orderItem.quantity;
    const unitPrice = data.unitPrice ?? orderItem.unitPrice;
    const totalPrice = quantity * unitPrice;

    const updatedItem = await prisma.orderItem.update({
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
    await this.updateOrderTotals(orderItem.orderId);

    return updatedItem;
  }

  /**
   * Delete order item
   */
  async deleteOrderItem(id: string): Promise<OrderItem> {
    const orderItem = await prisma.orderItem.findUnique({
      where: { id },
    });

    if (!orderItem) {
      throw new Error('Order item not found');
    }

    const deletedItem = await prisma.orderItem.delete({
      where: { id },
    });

    // Update order totals
    await this.updateOrderTotals(orderItem.orderId);

    return deletedItem;
  }

  /**
   * Update order totals based on items
   */
  private async updateOrderTotals(orderId: string): Promise<void> {
    const items = await prisma.orderItem.findMany({
      where: { orderId },
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const taxAmount = subtotal * 0.1; // Assuming 10% tax rate
    const totalAmount = subtotal + taxAmount;

    await prisma.order.update({
      where: { id: orderId },
      data: {
        subtotal,
        taxAmount,
        totalAmount,
      },
    });
  }

  /**
   * Create a new payment
   */
  async createPayment(data: CreatePaymentData): Promise<Payment> {
    // Check if payment number is unique
    const existingPayment = await prisma.payment.findUnique({
      where: { paymentNumber: data.paymentNumber },
    });

    if (existingPayment) {
      throw new Error('Payment number already exists');
    }

    // Verify order exists and belongs to tenant
    const order = await prisma.order.findFirst({
      where: {
        id: data.orderId,
        tenantId: data.tenantId,
      },
    });

    if (!order) {
      throw new Error('Order not found or does not belong to tenant');
    }

    return prisma.payment.create({
      data: {
        orderId: data.orderId,
        paymentNumber: data.paymentNumber,
        amount: data.amount,
        currency: data.currency || 'USD',
        paymentMethod: data.paymentMethod,
        paymentDate: data.paymentDate || new Date(),
        status: PaymentStatus.PENDING,
        referenceNumber: data.referenceNumber,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get payment by ID
   */
  async getPaymentById(id: string): Promise<Payment | null> {
    return prisma.payment.findUnique({
      where: { id },
      include: {
        order: {
          include: {
            customer: true,
          },
        },
      },
    });
  }

  /**
   * Update payment
   */
  async updatePayment(id: string, data: UpdatePaymentData): Promise<Payment> {
    return prisma.payment.update({
      where: { id },
      data,
    });
  }

  /**
   * Get payments by order
   */
  async getPaymentsByOrder(orderId: string): Promise<Payment[]> {
    return prisma.payment.findMany({
      where: { orderId },
      orderBy: {
        paymentDate: 'desc',
      },
    });
  }

  /**
   * Helper method to get tenant ID for an order
   */
  private async getOrderTenantId(orderId: string): Promise<string> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { tenantId: true },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    return order.tenantId;
  }
}