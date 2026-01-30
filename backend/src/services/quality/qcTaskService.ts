import { PrismaClient, QCTask, QCTaskStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateQCTaskData {
  name: string;
  description?: string;
  workOrderId: string;
  qcConfigId: string;
  assignedTo?: string;
  priority?: Priority;
  scheduledDate?: Date;
  notes?: string;
  tenantId: string;
}

export interface UpdateQCTaskData {
  name?: string;
  description?: string;
  assignedTo?: string;
  status?: QCTaskStatus;
  priority?: Priority;
  scheduledDate?: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  notes?: string;
}

export class QCTaskService {
  /**
   * Create a new QC task
   */
  async createQCTask(data: CreateQCTaskData): Promise<QCTask> {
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

    // Verify QC configuration exists and belongs to tenant
    const qcConfig = await prisma.qCConfiguration.findFirst({
      where: {
        id: data.qcConfigId,
        tenantId: data.tenantId,
      },
    });

    if (!qcConfig) {
      throw new Error('QC configuration not found or does not belong to tenant');
    }

    // Verify assigned user exists and belongs to tenant (if provided)
    if (data.assignedTo) {
      const user = await prisma.user.findFirst({
        where: {
          id: data.assignedTo,
          tenantId: data.tenantId,
        },
      });

      if (!user) {
        throw new Error('Assigned user not found or does not belong to tenant');
      }
    }

    // Generate a human-readable task ID
    const taskId = `QCTASK-${Date.now()}`;

    return prisma.qCTask.create({
      data: {
        taskId,
        name: data.name,
        description: data.description,
        workOrderId: data.workOrderId,
        qcConfigId: data.qcConfigId,
        assignedTo: data.assignedTo,
        status: QCTaskStatus.PENDING,
        priority: data.priority || Priority.MEDIUM,
        scheduledDate: data.scheduledDate,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get QC task by ID
   */
  async getQCTaskById(id: string): Promise<QCTask | null> {
    return prisma.qCTask.findUnique({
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
        qcConfig: true,
        assignedUser: {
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
   * Get QC tasks by tenant
   */
  async getQCTasksByTenant(tenantId: string, status?: QCTaskStatus): Promise<QCTask[]> {
    return prisma.qCTask.findMany({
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
   * Update QC task
   */
  async updateQCTask(id: string, data: UpdateQCTaskData): Promise<QCTask> {
    return prisma.qCTask.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete QC task (soft delete by changing status)
   */
  async deleteQCTask(id: string): Promise<QCTask> {
    return prisma.qCTask.update({
      where: { id },
      data: {
        status: QCTaskStatus.CANCELLED,
      },
    });
  }

  /**
   * Start QC task
   */
  async startQCTask(id: string): Promise<QCTask> {
    return prisma.qCTask.update({
      where: { id },
      data: {
        status: QCTaskStatus.IN_PROGRESS,
        actualStartDate: new Date(),
      },
    });
  }

  /**
   * Complete QC task
   */
  async completeQCTask(id: string): Promise<QCTask> {
    return prisma.qCTask.update({
      where: { id },
      data: {
        status: QCTaskStatus.COMPLETED,
        actualEndDate: new Date(),
      },
    });
  }
}