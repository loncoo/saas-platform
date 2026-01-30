import { PrismaClient, Tenant, TenantSetting } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateTenantData {
  name: string;
  subdomain: string;
  logoUrl?: string;
  primaryColor?: string;
}

export interface UpdateTenantData {
  name?: string;
  subdomain?: string;
  isActive?: boolean;
}

export class TenantService {
  /**
   * Create a new tenant with associated settings
   */
  async createTenant(data: CreateTenantData): Promise<Tenant> {
    // Generate unique schema name for the tenant
    const schemaName = `tenant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create tenant
    const tenant = await prisma.tenant.create({
      data: {
        name: data.name,
        subdomain: data.subdomain,
        schemaName,
        isActive: true,
      },
    });

    // Create default tenant settings
    await prisma.tenantSetting.create({
      data: {
        tenantId: tenant.id,
        logoUrl: data.logoUrl,
        primaryColor: data.primaryColor || '#3b82f6',
      },
    });

    return tenant;
  }

  /**
   * Get tenant by ID
   */
  async getTenantById(id: string): Promise<Tenant | null> {
    return prisma.tenant.findUnique({
      where: { id },
      include: {
        settings: true,
      },
    });
  }

  /**
   * Get tenant by subdomain
   */
  async getTenantBySubdomain(subdomain: string): Promise<Tenant | null> {
    return prisma.tenant.findUnique({
      where: { subdomain },
      include: {
        settings: true,
      },
    });
  }

  /**
   * Update tenant
   */
  async updateTenant(id: string, data: UpdateTenantData): Promise<Tenant> {
    return prisma.tenant.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete tenant (soft delete)
   */
  async deleteTenant(id: string): Promise<Tenant> {
    return prisma.tenant.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Get all tenants
   */
  async getAllTenants(): Promise<(Tenant & { settings: TenantSetting | null })[]> {
    return prisma.tenant.findMany({
      include: {
        settings: true,
      },
    });
  }

  /**
   * Update tenant settings
   */
  async updateTenantSettings(tenantId: string, settings: Partial<TenantSetting>): Promise<TenantSetting> {
    // Get existing settings or create new ones
    const existingSettings = await prisma.tenantSetting.findUnique({
      where: { tenantId },
    });

    if (existingSettings) {
      return prisma.tenantSetting.update({
        where: { tenantId },
        data: settings,
      });
    } else {
      return prisma.tenantSetting.create({
        data: {
          tenantId,
          ...settings,
        },
      });
    }
  }
}