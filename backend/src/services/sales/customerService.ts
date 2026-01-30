import { PrismaClient, Customer, CustomerStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateCustomerData {
  name: string;
  code: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  industry?: string;
  companySize?: string;
  creditRating?: string;
  notes?: string;
  tenantId: string;
}

export interface UpdateCustomerData {
  name?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  address?: string;
  industry?: string;
  companySize?: string;
  creditRating?: string;
  status?: CustomerStatus;
  notes?: string;
}

export class CustomerService {
  /**
   * Create a new customer
   */
  async createCustomer(data: CreateCustomerData): Promise<Customer> {
    // Check if customer code is unique
    const existingCustomer = await prisma.customer.findUnique({
      where: { code: data.code },
    });

    if (existingCustomer) {
      throw new Error('Customer code already exists');
    }

    return prisma.customer.create({
      data: {
        name: data.name,
        code: data.code,
        contactPerson: data.contactPerson,
        contactPhone: data.contactPhone,
        contactEmail: data.contactEmail,
        address: data.address,
        industry: data.industry,
        companySize: data.companySize,
        creditRating: data.creditRating,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get customer by ID
   */
  async getCustomerById(id: string): Promise<Customer | null> {
    return prisma.customer.findUnique({
      where: { id },
    });
  }

  /**
   * Get customer by code
   */
  async getCustomerByCode(code: string): Promise<Customer | null> {
    return prisma.customer.findUnique({
      where: { code },
    });
  }

  /**
   * Get customers by tenant
   */
  async getCustomersByTenant(tenantId: string, status?: CustomerStatus): Promise<Customer[]> {
    return prisma.customer.findMany({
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
   * Update customer
   */
  async updateCustomer(id: string, data: UpdateCustomerData): Promise<Customer> {
    return prisma.customer.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete customer (soft delete by changing status)
   */
  async deleteCustomer(id: string): Promise<Customer> {
    return prisma.customer.update({
      where: { id },
      data: {
        status: CustomerStatus.INACTIVE,
      },
    });
  }
}