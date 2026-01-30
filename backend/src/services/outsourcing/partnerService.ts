import { PrismaClient, OutsourcingPartner, OutsourcingPartnerStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateOutsourcingPartnerData {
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

export interface UpdateOutsourcingPartnerData {
  name?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  deliveryTerms?: string;
  rating?: number;
  status?: OutsourcingPartnerStatus;
  notes?: string;
}

export class OutsourcingPartnerService {
  /**
   * Create a new outsourcing partner
   */
  async createOutsourcingPartner(data: CreateOutsourcingPartnerData): Promise<OutsourcingPartner> {
    // Check if partner code is unique
    const existingPartner = await prisma.outsourcingPartner.findUnique({
      where: { code: data.code },
    });

    if (existingPartner) {
      throw new Error('Outsourcing partner code already exists');
    }

    return prisma.outsourcingPartner.create({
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
   * Get outsourcing partner by ID
   */
  async getOutsourcingPartnerById(id: string): Promise<OutsourcingPartner | null> {
    return prisma.outsourcingPartner.findUnique({
      where: { id },
    });
  }

  /**
   * Get outsourcing partner by code
   */
  async getOutsourcingPartnerByCode(code: string): Promise<OutsourcingPartner | null> {
    return prisma.outsourcingPartner.findUnique({
      where: { code },
    });
  }

  /**
   * Get outsourcing partners by tenant
   */
  async getOutsourcingPartnersByTenant(tenantId: string, status?: OutsourcingPartnerStatus): Promise<OutsourcingPartner[]> {
    return prisma.outsourcingPartner.findMany({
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
   * Update outsourcing partner
   */
  async updateOutsourcingPartner(id: string, data: UpdateOutsourcingPartnerData): Promise<OutsourcingPartner> {
    return prisma.outsourcingPartner.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete outsourcing partner (soft delete by changing status)
   */
  async deleteOutsourcingPartner(id: string): Promise<OutsourcingPartner> {
    return prisma.outsourcingPartner.update({
      where: { id },
      data: {
        status: OutsourcingPartnerStatus.INACTIVE,
      },
    });
  }
}