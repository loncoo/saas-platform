import { PrismaClient, Warehouse, WarehouseStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateWarehouseData {
  name: string;
  code: string;
  description?: string;
  address?: string;
  contactPerson?: string;
  contactPhone?: string;
  managerId?: string;
  capacity?: number;
  tenantId: string;
}

export interface UpdateWarehouseData {
  name?: string;
  description?: string;
  address?: string;
  contactPerson?: string;
  contactPhone?: string;
  managerId?: string;
  capacity?: number;
  status?: WarehouseStatus;
}

export class WarehouseService {
  /**
   * Create a new warehouse
   */
  async createWarehouse(data: CreateWarehouseData): Promise<Warehouse> {
    // Check if warehouse code is unique
    const existingWarehouse = await prisma.warehouse.findUnique({
      where: { code: data.code },
    });

    if (existingWarehouse) {
      throw new Error('Warehouse code already exists');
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

    return prisma.warehouse.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        address: data.address,
        contactPerson: data.contactPerson,
        contactPhone: data.contactPhone,
        managerId: data.managerId,
        capacity: data.capacity,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get warehouse by ID
   */
  async getWarehouseById(id: string): Promise<Warehouse | null> {
    return prisma.warehouse.findUnique({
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
        locations: {
          select: {
            id: true,
            name: true,
            code: true,
            type: true,
            status: true,
          },
        },
      },
    });
  }

  /**
   * Get warehouse by code
   */
  async getWarehouseByCode(code: string): Promise<Warehouse | null> {
    return prisma.warehouse.findUnique({
      where: { code },
    });
  }

  /**
   * Get warehouses by tenant
   */
  async getWarehousesByTenant(tenantId: string, status?: WarehouseStatus): Promise<Warehouse[]> {
    return prisma.warehouse.findMany({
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
        createdAt: 'desc',
      },
    });
  }

  /**
   * Update warehouse
   */
  async updateWarehouse(id: string, data: UpdateWarehouseData): Promise<Warehouse> {
    return prisma.warehouse.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete warehouse (soft delete by changing status)
   */
  async deleteWarehouse(id: string): Promise<Warehouse> {
    return prisma.warehouse.update({
      where: { id },
      data: {
        status: WarehouseStatus.INACTIVE,
      },
    });
  }
}