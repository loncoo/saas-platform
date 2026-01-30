import { PrismaClient, OutsourcingTask, OutsourcingTaskStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateOutsourcingTaskData {
  name: string;
  description?: string;
  workOrderId: string;
  partnerId: string;
  priority?: Priority;
  scheduledStart?: Date;
  scheduledEnd?: Date;
  quantity: number;
  unitCost: number;
  currency?: string;
  notes?: string;
  tenantId: string;
}

export interface UpdateOutsourcingTaskData {
  name?: string;
  description?: string;
  priority?: Priority;
  scheduledStart?: Date;
  scheduledEnd?: Date;
  actualStart?: Date;
  actualEnd?: Date;
  quantity?: number;
  unitCost?: number;
  assignedTo?: string;
  notes?: string;
  status?: OutsourcingTaskStatus;
}

export class OutsourcingTaskService {
  /**
   * Create a new outsourcing task
   */
  async createOutsourcingTask(data: CreateOutsourcingTaskData): Promise<OutsourcingTask> {
    // Verify work order exists and belongs to tenant
    const workOrder = await prisma.workOrder.findFirst({
      where: {
        id: data.workOrderId,
        tenantId: data.tenantId,
      },
    });

    if (!workOrder) {
      throw new Error('Work order not found or does not belong to tenant');
    }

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

    // Generate a task number
    const taskNumber = `OST-${Date.now()}`;

    // Calculate total amount
    const totalAmount = data.quantity * data.unitCost;

    return prisma.outsourcingTask.create({
      data: {
        taskNumber,
        name: data.name,
        description: data.description,
        workOrderId: data.workOrderId,
        partnerId: data.partnerId,
        priority: data.priority || Priority.MEDIUM,
        scheduledStart: data.scheduledStart,
        scheduledEnd: data.scheduledEnd,
        quantity: data.quantity,
        unitCost: data.unitCost,
        totalAmount,
        currency: data.currency || 'USD',
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get outsourcing task by ID
   */
  async getOutsourcingTaskById(id: string): Promise<OutsourcingTask | null> {
    return prisma.outsourcingTask.findUnique({
      where: { id },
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
        assignedUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        receipts: true,
      },
    });
  }

  /**
   * Get outsourcing tasks by tenant
   */
  async getOutsourcingTasksByTenant(tenantId: string, status?: OutsourcingTaskStatus): Promise<OutsourcingTask[]> {
    return prisma.outsourcingTask.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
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
        assignedUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Get outsourcing tasks by work order
   */
  async getOutsourcingTasksByWorkOrder(workOrderId: string): Promise<OutsourcingTask[]> {
    return prisma.outsourcingTask.findMany({
      where: { workOrderId },
      include: {
        partner: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        assignedUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Update outsourcing task
   */
  async updateOutsourcingTask(id: string, data: UpdateOutsourcingTaskData): Promise<OutsourcingTask> {
    const task = await prisma.outsourcingTask.findUnique({
      where: { id },
    });

    if (!task) {
      throw new Error('Outsourcing task not found');
    }

    // If quantity or unit cost changes, recalculate total amount
    let totalAmount = task.totalAmount;
    if (typeof data.quantity !== 'undefined' || typeof data.unitCost !== 'undefined') {
      const quantity = data.quantity ?? task.quantity;
      const unitCost = data.unitCost ?? task.unitCost;
      totalAmount = quantity * unitCost;
    }

    return prisma.outsourcingTask.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description && { description: data.description }),
        ...(data.priority && { priority: data.priority }),
        ...(data.scheduledStart && { scheduledStart: data.scheduledStart }),
        ...(data.scheduledEnd && { scheduledEnd: data.scheduledEnd }),
        ...(data.actualStart && { actualStart: data.actualStart }),
        ...(data.actualEnd && { actualEnd: data.actualEnd }),
        ...(typeof data.quantity !== 'undefined' && { quantity: data.quantity }),
        ...(typeof data.unitCost !== 'undefined' && { unitCost: data.unitCost }),
        totalAmount,
        ...(data.assignedTo && { assignedTo: data.assignedTo }),
        ...(data.notes && { notes: data.notes }),
        ...(data.status && { status: data.status }),
      },
    });
  }

  /**
   * Start outsourcing task
   */
  async startOutsourcingTask(id: string): Promise<OutsourcingTask> {
    return prisma.outsourcingTask.update({
      where: { id },
      data: {
        status: OutsourcingTaskStatus.IN_PROGRESS,
        actualStart: new Date(),
      },
    });
  }

  /**
   * Complete outsourcing task
   */
  async completeOutsourcingTask(id: string): Promise<OutsourcingTask> {
    return prisma.outsourcingTask.update({
      where: { id },
      data: {
        status: OutsourcingTaskStatus.COMPLETED,
        actualEnd: new Date(),
      },
    });
  }

  /**
   * Cancel outsourcing task
   */
  async cancelOutsourcingTask(id: string): Promise<OutsourcingTask> {
    return prisma.outsourcingTask.update({
      where: { id },
      data: {
        status: OutsourcingTaskStatus.CANCELLED,
      },
    });
  }
}