import { PrismaClient, OutsourcingReceipt, OutsourcingReceiptStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateOutsourcingReceiptData {
  taskId: string;
  receivedBy: string;
  quantity: number;
  unitCost: number;
  notes?: string;
  tenantId: string;
}

export interface UpdateOutsourcingReceiptData {
  quantity?: number;
  unitCost?: number;
  acceptedQty?: number;
  rejectedQty?: number;
  notes?: string;
  status?: OutsourcingReceiptStatus;
}

export class OutsourcingReceiptService {
  /**
   * Create a new outsourcing receipt
   */
  async createOutsourcingReceipt(data: CreateOutsourcingReceiptData): Promise<OutsourcingReceipt> {
    // Verify task exists and belongs to tenant
    const task = await prisma.outsourcingTask.findFirst({
      where: {
        id: data.taskId,
        tenantId: data.tenantId,
      },
    });

    if (!task) {
      throw new Error('Outsourcing task not found or does not belong to tenant');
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
    const receiptNumber = `OSR-${Date.now()}`;

    // Calculate total amount
    const totalAmount = data.quantity * data.unitCost;

    return prisma.outsourcingReceipt.create({
      data: {
        receiptNumber,
        taskId: data.taskId,
        receivedBy: data.receivedBy,
        quantity: data.quantity,
        unitCost: data.unitCost,
        totalAmount,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get outsourcing receipt by ID
   */
  async getOutsourcingReceiptById(id: string): Promise<OutsourcingReceipt | null> {
    return prisma.outsourcingReceipt.findUnique({
      where: { id },
      include: {
        task: {
          include: {
            workOrder: {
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
            partner: {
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
            email: true,
          },
        },
      },
    });
  }

  /**
   * Get outsourcing receipts by tenant
   */
  async getOutsourcingReceiptsByTenant(tenantId: string, status?: OutsourcingReceiptStatus): Promise<OutsourcingReceipt[]> {
    return prisma.outsourcingReceipt.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        task: {
          include: {
            workOrder: {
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
            partner: {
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
   * Get outsourcing receipts by task
   */
  async getOutsourcingReceiptsByTask(taskId: string): Promise<OutsourcingReceipt[]> {
    return prisma.outsourcingReceipt.findMany({
      where: { taskId },
      include: {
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
   * Update outsourcing receipt
   */
  async updateOutsourcingReceipt(id: string, data: UpdateOutsourcingReceiptData): Promise<OutsourcingReceipt> {
    const receipt = await prisma.outsourcingReceipt.findUnique({
      where: { id },
    });

    if (!receipt) {
      throw new Error('Outsourcing receipt not found');
    }

    // If quantity or unit cost changes, recalculate total amount
    let totalAmount = receipt.totalAmount;
    if (typeof data.quantity !== 'undefined' || typeof data.unitCost !== 'undefined') {
      const quantity = data.quantity ?? receipt.quantity;
      const unitCost = data.unitCost ?? receipt.unitCost;
      totalAmount = quantity * unitCost;
    }

    return prisma.outsourcingReceipt.update({
      where: { id },
      data: {
        ...(typeof data.quantity !== 'undefined' && { quantity: data.quantity }),
        ...(typeof data.unitCost !== 'undefined' && { unitCost: data.unitCost }),
        ...(typeof data.acceptedQty !== 'undefined' && { acceptedQty: data.acceptedQty }),
        ...(typeof data.rejectedQty !== 'undefined' && { rejectedQty: data.rejectedQty }),
        totalAmount,
        ...(data.notes && { notes: data.notes }),
        ...(data.status && { status: data.status }),
      },
    });
  }

  /**
   * Approve outsourcing receipt (accept all items)
   */
  async approveOutsourcingReceipt(id: string): Promise<OutsourcingReceipt> {
    const receipt = await prisma.outsourcingReceipt.findUnique({
      where: { id },
    });

    if (!receipt) {
      throw new Error('Outsourcing receipt not found');
    }

    return prisma.outsourcingReceipt.update({
      where: { id },
      data: {
        acceptedQty: receipt.quantity,
        rejectedQty: 0,
        status: OutsourcingReceiptStatus.APPROVED,
      },
    });
  }

  /**
   * Reject outsourcing receipt (reject all items)
   */
  async rejectOutsourcingReceipt(id: string): Promise<OutsourcingReceipt> {
    const receipt = await prisma.outsourcingReceipt.findUnique({
      where: { id },
    });

    if (!receipt) {
      throw new Error('Outsourcing receipt not found');
    }

    return prisma.outsourcingReceipt.update({
      where: { id },
      data: {
        acceptedQty: 0,
        rejectedQty: receipt.quantity,
        status: OutsourcingReceiptStatus.REJECTED,
      },
    });
  }
}