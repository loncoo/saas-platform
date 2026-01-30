import { PrismaClient, CostCenter, CostCenterStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateCostCenterData {
  code: string;
  name: string;
  description?: string;
  managerId?: string;
  budgetAmount?: number;
  tenantId: string;
}

export interface UpdateCostCenterData {
  name?: string;
  description?: string;
  managerId?: string;
  budgetAmount?: number;
  status?: CostCenterStatus;
}

export class CostCenterService {
  /**
   * Create a new cost center
   */
  async createCostCenter(data: CreateCostCenterData): Promise<CostCenter> {
    // Check if cost center code is unique
    const existingCostCenter = await prisma.costCenter.findUnique({
      where: { code: data.code },
    });

    if (existingCostCenter) {
      throw new Error('Cost center code already exists');
    }

    // Verify manager user exists and belongs to tenant (if provided)
    if (data.managerId) {
      const user = await prisma.user.findFirst({
        where: {
          id: data.managerId,
          tenantId: data.tenantId,
        },
      });

      if (!user) {
        throw new Error('Manager user not found or does not belong to tenant');
      }
    }

    return prisma.costCenter.create({
      data: {
        code: data.code,
        name: data.name,
        description: data.description,
        managerId: data.managerId,
        budgetAmount: data.budgetAmount || 0,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get cost center by ID
   */
  async getCostCenterById(id: string): Promise<CostCenter | null> {
    return prisma.costCenter.findUnique({
      where: { id },
      include: {
        manager: {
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
   * Get cost center by code
   */
  async getCostCenterByCode(code: string): Promise<CostCenter | null> {
    return prisma.costCenter.findUnique({
      where: { code },
    });
  }

  /**
   * Get cost centers by tenant
   */
  async getCostCentersByTenant(tenantId: string, status?: CostCenterStatus): Promise<CostCenter[]> {
    return prisma.costCenter.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        code: 'asc',
      },
    });
  }

  /**
   * Update cost center
   */
  async updateCostCenter(id: string, data: UpdateCostCenterData): Promise<CostCenter> {
    return prisma.costCenter.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete cost center (soft delete by changing status)
   */
  async deleteCostCenter(id: string): Promise<CostCenter> {
    return prisma.costCenter.update({
      where: { id },
      data: {
        status: CostCenterStatus.ARCHIVED,
      },
    });
  }

  /**
   * Update cost center actual amounts and variance
   */
  async updateCostCenterActuals(costCenterId: string, actualAmount: number): Promise<CostCenter> {
    const costCenter = await prisma.costCenter.findUnique({
      where: { id: costCenterId },
    });

    if (!costCenter) {
      throw new Error('Cost center not found');
    }

    const variance = costCenter.budgetAmount - actualAmount;

    return prisma.costCenter.update({
      where: { id: costCenterId },
      data: {
        actualAmount,
        variance,
      },
    });
  }
}