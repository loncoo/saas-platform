import { PrismaClient, Supplier, SupplierStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateSupplierData {
  name: string;
  code: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  deliveryTerms?: string;
  rating?: number;
  notes?: string;
  tenantId: string;
}

export interface UpdateSupplierData {
  name?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  deliveryTerms?: string;
  rating?: number;
  status?: SupplierStatus;
  notes?: string;
}

export class SupplierService {
  /**
   * Create a new supplier
   */
  async createSupplier(data: CreateSupplierData): Promise<Supplier> {
    // Check if supplier code is unique
    const existingSupplier = await prisma.supplier.findUnique({
      where: { code: data.code },
    });

    if (existingSupplier) {
      throw new Error('Supplier code already exists');
    }

    return prisma.supplier.create({
      data: {
        name: data.name,
        code: data.code,
        contactPerson: data.contactPerson,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        address: data.address,
        taxId: data.taxId,
        paymentTerms: data.paymentTerms,
        deliveryTerms: data.deliveryTerms,
        rating: data.rating,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get supplier by ID
   */
  async getSupplierById(id: string): Promise<Supplier | null> {
    return prisma.supplier.findUnique({
      where: { id },
    });
  }

  /**
   * Get supplier by code
   */
  async getSupplierByCode(code: string): Promise<Supplier | null> {
    return prisma.supplier.findUnique({
      where: { code },
    });
  }

  /**
   * Get suppliers by tenant
   */
  async getSuppliersByTenant(tenantId: string, status?: SupplierStatus): Promise<Supplier[]> {
    return prisma.supplier.findMany({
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
   * Update supplier
   */
  async updateSupplier(id: string, data: UpdateSupplierData): Promise<Supplier> {
    return prisma.supplier.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete supplier (soft delete by changing status)
   */
  async deleteSupplier(id: string): Promise<Supplier> {
    return prisma.supplier.update({
      where: { id },
      data: {
        status: SupplierStatus.INACTIVE,
      },
    });
  }
}