import { PrismaClient, QCConfiguration, QCConfigStatus, QCType } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateQCConfigurationData {
  name: string;
  description?: string;
  qcType: QCType;
  inspectionLevel: string;
  samplingMethod: string;
  acceptanceCriteria: any; // JSON data
  tenantId: string;
}

export interface UpdateQCConfigurationData {
  name?: string;
  description?: string;
  qcType?: QCType;
  inspectionLevel?: string;
  samplingMethod?: string;
  acceptanceCriteria?: any; // JSON data
  status?: QCConfigStatus;
}

export class QCConfigurationService {
  /**
   * Create a new QC configuration
   */
  async createQCConfiguration(data: CreateQCConfigurationData): Promise<QCConfiguration> {
    return prisma.qCConfiguration.create({
      data: {
        name: data.name,
        description: data.description,
        qcType: data.qcType,
        inspectionLevel: data.inspectionLevel,
        samplingMethod: data.samplingMethod,
        acceptanceCriteria: data.acceptanceCriteria,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get QC configuration by ID
   */
  async getQCConfigurationById(id: string): Promise<QCConfiguration | null> {
    return prisma.qCConfiguration.findUnique({
      where: { id },
    });
  }

  /**
   * Get QC configurations by tenant
   */
  async getQCConfigurationsByTenant(tenantId: string, status?: QCConfigStatus): Promise<QCConfiguration[]> {
    return prisma.qCConfiguration.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Update QC configuration
   */
  async updateQCConfiguration(id: string, data: UpdateQCConfigurationData): Promise<QCConfiguration> {
    return prisma.qCConfiguration.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete QC configuration (soft delete by changing status)
   */
  async deleteQCConfiguration(id: string): Promise<QCConfiguration> {
    return prisma.qCConfiguration.update({
      where: { id },
      data: {
        status: QCConfigStatus.ARCHIVED,
      },
    });
  }
}