import { PrismaClient, QCResult, QCResultStatusEnum, QCResultStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateQCResultData {
  qcTaskId: string;
  inspectedBy: string;
  resultStatus: QCResultStatus;
  sampleSize: number;
  passedCount: number;
  failedCount: number;
  defectDetails?: any; // JSON data
  correctiveActions?: any; // JSON data
  notes?: string;
  tenantId: string;
}

export interface UpdateQCResultData {
  resultStatus?: QCResultStatus;
  sampleSize?: number;
  passedCount?: number;
  failedCount?: number;
  defectDetails?: any; // JSON data
  correctiveActions?: any; // JSON data
  notes?: string;
  status?: QCResultStatusEnum;
}

export class QCResultService {
  /**
   * Create a new QC result
   */
  async createQCResult(data: CreateQCResultData): Promise<QCResult> {
    // Verify QC task exists and belongs to tenant
    const qcTask = await prisma.qCTask.findFirst({
      where: {
        id: data.qcTaskId,
        tenantId: data.tenantId,
      },
    });

    if (!qcTask) {
      throw new Error('QC task not found or does not belong to tenant');
    }

    // Verify inspector user exists and belongs to tenant
    const user = await prisma.user.findFirst({
      where: {
        id: data.inspectedBy,
        tenantId: data.tenantId,
      },
    });

    if (!user) {
      throw new Error('Inspector user not found or does not belong to tenant');
    }

    return prisma.qCResult.create({
      data: {
        qcTaskId: data.qcTaskId,
        inspectedBy: data.inspectedBy,
        resultStatus: data.resultStatus,
        sampleSize: data.sampleSize,
        passedCount: data.passedCount,
        failedCount: data.failedCount,
        defectDetails: data.defectDetails,
        correctiveActions: data.correctiveActions,
        notes: data.notes,
        status: QCResultStatusEnum.PENDING,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get QC result by ID
   */
  async getQCResultById(id: string): Promise<QCResult | null> {
    return prisma.qCResult.findUnique({
      where: { id },
      include: {
        qcTask: {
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
          },
        },
        inspectedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        qcDefects: true,
      },
    });
  }

  /**
   * Get QC results by tenant
   */
  async getQCResultsByTenant(tenantId: string, status?: QCResultStatusEnum): Promise<QCResult[]> {
    return prisma.qCResult.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        qcTask: {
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
          },
        },
        inspectedByUser: {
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
   * Get QC results by task
   */
  async getQCResultsByTask(qcTaskId: string): Promise<QCResult[]> {
    return prisma.qCResult.findMany({
      where: { qcTaskId },
      include: {
        inspectedByUser: {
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
   * Update QC result
   */
  async updateQCResult(id: string, data: UpdateQCResultData): Promise<QCResult> {
    return prisma.qCResult.update({
      where: { id },
      data,
    });
  }

  /**
   * Approve QC result
   */
  async approveQCResult(id: string): Promise<QCResult> {
    return prisma.qCResult.update({
      where: { id },
      data: {
        status: QCResultStatusEnum.APPROVED,
      },
    });
  }

  /**
   * Reject QC result
   */
  async rejectQCResult(id: string): Promise<QCResult> {
    return prisma.qCResult.update({
      where: { id },
      data: {
        status: QCResultStatusEnum.REJECTED,
      },
    });
  }
}