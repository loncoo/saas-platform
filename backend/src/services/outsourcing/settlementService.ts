import { PrismaClient, OutsourcingSettlement, OutsourcingSettlementStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateOutsourcingSettlementData {
  taskIds: string[];
  partnerId: string;
  totalAmount: number;
  taxAmount?: number;
  currency?: string;
  notes?: string;
  dueDate?: Date;
  processedBy: string;
  tenantId: string;
}

export interface UpdateOutsourcingSettlementData {
  totalAmount?: number;
  taxAmount?: number;
  notes?: string;
  dueDate?: Date;
  status?: OutsourcingSettlementStatus;
}

export class OutsourcingSettlementService {
  /**
   * Create a new outsourcing settlement
   */
  async createOutsourcingSettlement(data: CreateOutsourcingSettlementData): Promise<OutsourcingSettlement> {
    // Verify partner exists and belongs to tenant
    const partner = await prisma.outsourcingPartner.findFirst({
      where: {
        id: data.partnerId,
        tenantId: data.tenantId,
      },
    });

    if (!partner) {
      throw new Error('Outsourcing partner not found or does not belong to tenant');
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

    // Verify all tasks exist and belong to tenant
    for (const taskId of data.taskIds) {
      const task = await prisma.outsourcingTask.findFirst({
        where: {
          id: taskId,
          tenantId: data.tenantId,
        },
      });

      if (!task) {
        throw new Error(`Outsourcing task ${taskId} not found or does not belong to tenant`);
      }
    }

    // Generate a settlement number
    const settlementNumber = `OSS-${Date.now()}`;

    // Calculate net amount
    const netAmount = data.totalAmount - (data.taxAmount || 0);

    return prisma.outsourcingSettlement.create({
      data: {
        settlementNumber,
        taskIds: data.taskIds,
        partnerId: data.partnerId,
        totalAmount: data.totalAmount,
        taxAmount: data.taxAmount || 0,
        netAmount,
        currency: data.currency || 'USD',
        settlementDate: new Date(),
        dueDate: data.dueDate,
        notes: data.notes,
        processedBy: data.processedBy,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get outsourcing settlement by ID
   */
  async getOutsourcingSettlementById(id: string): Promise<OutsourcingSettlement | null> {
    return prisma.outsourcingSettlement.findUnique({
      where: { id },
      include: {
        partner: {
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
   * Get outsourcing settlements by tenant
   */
  async getOutsourcingSettlementsByTenant(tenantId: string, status?: OutsourcingSettlementStatus): Promise<OutsourcingSettlement[]> {
    return prisma.outsourcingSettlement.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        partner: {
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
          },
        },
      },
      orderBy: {
        settlementDate: 'desc',
      },
    });
  }

  /**
   * Get outsourcing settlements by partner
   */
  async getOutsourcingSettlementsByPartner(partnerId: string): Promise<OutsourcingSettlement[]> {
    return prisma.outsourcingSettlement.findMany({
      where: { partnerId },
      include: {
        processedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        settlementDate: 'desc',
      },
    });
  }

  /**
   * Update outsourcing settlement
   */
  async updateOutsourcingSettlement(id: string, data: UpdateOutsourcingSettlementData): Promise<OutsourcingSettlement> {
    const settlement = await prisma.outsourcingSettlement.findUnique({
      where: { id },
    });

    if (!settlement) {
      throw new Error('Outsourcing settlement not found');
    }

    // If total amount or tax amount changes, recalculate net amount
    let netAmount = settlement.netAmount;
    if (typeof data.totalAmount !== 'undefined' || typeof data.taxAmount !== 'undefined') {
      const totalAmount = data.totalAmount ?? settlement.totalAmount;
      const taxAmount = data.taxAmount ?? settlement.taxAmount;
      netAmount = totalAmount - taxAmount;
    }

    return prisma.outsourcingSettlement.update({
      where: { id },
      data: {
        ...(typeof data.totalAmount !== 'undefined' && { totalAmount: data.totalAmount }),
        ...(typeof data.taxAmount !== 'undefined' && { taxAmount: data.taxAmount }),
        netAmount,
        ...(data.notes && { notes: data.notes }),
        ...(data.dueDate && { dueDate: data.dueDate }),
        ...(data.status && { status: data.status }),
      },
    });
  }

  /**
   * Approve outsourcing settlement
   */
  async approveOutsourcingSettlement(id: string): Promise<OutsourcingSettlement> {
    return prisma.outsourcingSettlement.update({
      where: { id },
      data: {
        status: OutsourcingSettlementStatus.APPROVED,
      },
    });
  }

  /**
   * Mark outsourcing settlement as paid
   */
  async payOutsourcingSettlement(id: string): Promise<OutsourcingSettlement> {
    return prisma.outsourcingSettlement.update({
      where: { id },
      data: {
        status: OutsourcingSettlementStatus.PAID,
      },
    });
  }

  /**
   * Calculate settlement for tasks
   */
  async calculateSettlementForTasks(taskIds: string[]): Promise<{ totalAmount: number; taskDetails: any[] }> {
    const tasks = await prisma.outsourcingTask.findMany({
      where: {
        id: {
          in: taskIds,
        },
      },
    });

    if (tasks.length !== taskIds.length) {
      throw new Error('One or more tasks not found');
    }

    // Verify all tasks belong to the same partner
    const partnerIds = [...new Set(tasks.map(task => task.partnerId))];
    if (partnerIds.length > 1) {
      throw new Error('All tasks must belong to the same partner for settlement');
    }

    const totalAmount = tasks.reduce((sum, task) => sum + task.totalAmount, 0);
    
    const taskDetails = tasks.map(task => ({
      id: task.id,
      taskNumber: task.taskNumber,
      name: task.name,
      quantity: task.quantity,
      unitCost: task.unitCost,
      totalAmount: task.totalAmount,
      currency: task.currency,
    }));

    return {
      totalAmount,
      taskDetails
    };
  }
}