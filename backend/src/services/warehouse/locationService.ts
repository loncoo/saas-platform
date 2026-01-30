import { PrismaClient, Location, LocationType, LocationStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateLocationData {
  warehouseId: string;
  name: string;
  code: string;
  description?: string;
  type: LocationType;
  maxCapacity?: number;
  tenantId: string;
}

export interface UpdateLocationData {
  name?: string;
  description?: string;
  type?: LocationType;
  maxCapacity?: number;
  status?: LocationStatus;
}

export class LocationService {
  /**
   * Create a new location
   */
  async createLocation(data: CreateLocationData): Promise<Location> {
    // Check if location code is unique
    const existingLocation = await prisma.location.findUnique({
      where: { code: data.code },
    });

    if (existingLocation) {
      throw new Error('Location code already exists');
    }

    // Verify warehouse exists and belongs to tenant
    const warehouse = await prisma.warehouse.findFirst({
      where: {
        id: data.warehouseId,
        tenantId: data.tenantId,
      },
    });

    if (!warehouse) {
      throw new Error('Warehouse not found or does not belong to tenant');
    }

    return prisma.location.create({
      data: {
        warehouseId: data.warehouseId,
        name: data.name,
        code: data.code,
        description: data.description,
        type: data.type,
        maxCapacity: data.maxCapacity,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get location by ID
   */
  async getLocationById(id: string): Promise<Location | null> {
    return prisma.location.findUnique({
      where: { id },
      include: {
        warehouse: {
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
   * Get location by code
   */
  async getLocationByCode(code: string): Promise<Location | null> {
    return prisma.location.findUnique({
      where: { code },
    });
  }

  /**
   * Get locations by warehouse
   */
  async getLocationsByWarehouse(warehouseId: string, type?: LocationType, status?: LocationStatus): Promise<Location[]> {
    return prisma.location.findMany({
      where: {
        warehouseId,
        ...(type && { type }),
        ...(status && { status }),
      },
      include: {
        warehouse: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  /**
   * Get locations by tenant
   */
  async getLocationsByTenant(tenantId: string, type?: LocationType, status?: LocationStatus): Promise<Location[]> {
    return prisma.location.findMany({
      where: {
        tenantId,
        ...(type && { type }),
        ...(status && { status }),
      },
      include: {
        warehouse: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  /**
   * Update location
   */
  async updateLocation(id: string, data: UpdateLocationData): Promise<Location> {
    return prisma.location.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete location (soft delete by changing status)
   */
  async deleteLocation(id: string): Promise<Location> {
    return prisma.location.update({
      where: { id },
      data: {
        status: LocationStatus.DISABLED,
      },
    });
  }
}