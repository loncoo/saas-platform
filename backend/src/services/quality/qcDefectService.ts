import { PrismaClient, QCDefect, DefectStatus, DefectSeverity } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateQCDefectData {
  qcResultId: string;
  defectType: string;
  severity: DefectSeverity;
  description?: string;
  quantity: number;
  rootCause?: string;
  notes?: string;
  tenantId: string;
}

export interface UpdateQCDefectData {
  defectType?: string;
  severity?: DefectSeverity;
  description?: string;
  quantity?: number;
  rootCause?: string;
  status?: DefectStatus;
  resolvedBy?: string;
  resolvedAt?: Date;
  notes?: string;
}

export class QCDefectService {
  /**
   * Create a new QC defect
   */
  async createQCDefect(data: CreateQCDefectData): Promise<QCDefect> {
    // Verify QC result exists and belongs to tenant
    const qcResult = await prisma.qCResult.findFirst({
      where: {
        id: data.qcResultId,
        tenantId: data.tenantId,
      },
    });

    if (!qcResult) {
      throw new Error('QC result not found or does not belong to tenant');
    }

    return prisma.qCDefect.create({
      data: {
        qcResultId: data.qcResultId,
        defectType: data.defectType,
        severity: data.severity,
        description: data.description,
        quantity: data.quantity,
        rootCause: data.rootCause,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get QC defect by ID
   */
  async getQCDefectById(id: string): Promise<QCDefect | null> {
    return prisma.qCDefect.findUnique({
      where: { id },
      include: {
        qcResult: {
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
          },
        },
        resolvedByUser: {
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
   * Get QC defects by tenant
   */
  async getQCDefectsByTenant(tenantId: string, status?: DefectStatus): Promise<QCDefect[]> {
    return prisma.qCDefect.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        qcResult: {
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
          },
        },
        resolvedByUser: {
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
   * Get QC defects by result
   */
  async getQCDefectsByResult(qcResultId: string): Promise<QCDefect[]> {
    return prisma.qCDefect.findMany({
      where: { qcResultId },
      include: {
        resolvedByUser: {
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
   * Update QC defect
   */
  async updateQCDefect(id: string, data: UpdateQCDefectData): Promise<QCDefect> {
    return prisma.qCDefect.update({
      where: { id },
      data,
    });
  }

  /**
   * Resolve QC defect
   */
  async resolveQCDefect(id: string, resolvedBy: string): Promise<QCDefect> {
    return prisma.qCDefect.update({
      where: { id },
      data: {
        status: DefectStatus.RESOLVED,
        resolvedBy,
        resolvedAt: new Date(),
      },
    });
  }

  /**
   * Close QC defect
   */
  async closeQCDefect(id: string): Promise<QCDefect> {
    return prisma.qCDefect.update({
      where: { id },
      data: {
        status: DefectStatus.CLOSED,
      },
    });
  }
}