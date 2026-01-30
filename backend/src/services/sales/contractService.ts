import { PrismaClient, Contract, ContractStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateContractData {
  contractNumber: string;
  customerId: string;
  quoteId?: string;
  title: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  totalAmount?: number;
  currency?: string;
  terms?: string;
  notes?: string;
  tenantId: string;
}

export interface UpdateContractData {
  title?: string;
  description?: string;
  status?: ContractStatus;
  startDate?: Date;
  endDate?: Date;
  totalAmount?: number;
  terms?: string;
  notes?: string;
}

export class ContractService {
  /**
   * Create a new contract
   */
  async createContract(data: CreateContractData): Promise<Contract> {
    // Check if contract number is unique
    const existingContract = await prisma.contract.findUnique({
      where: { contractNumber: data.contractNumber },
    });

    if (existingContract) {
      throw new Error('Contract number already exists');
    }

    // Verify customer exists and belongs to tenant
    const customer = await prisma.customer.findFirst({
      where: {
        id: data.customerId,
        tenantId: data.tenantId,
      },
    });

    if (!customer) {
      throw new Error('Customer not found or does not belong to tenant');
    }

    // Verify quote exists and belongs to tenant (if provided)
    if (data.quoteId) {
      const quote = await prisma.quote.findFirst({
        where: {
          id: data.quoteId,
          tenantId: data.tenantId,
        },
      });

      if (!quote) {
        throw new Error('Quote not found or does not belong to tenant');
      }
    }

    return prisma.contract.create({
      data: {
        contractNumber: data.contractNumber,
        customerId: data.customerId,
        quoteId: data.quoteId,
        title: data.title,
        description: data.description,
        status: ContractStatus.DRAFT,
        startDate: data.startDate,
        endDate: data.endDate,
        totalAmount: data.totalAmount || 0,
        currency: data.currency || 'USD',
        terms: data.terms,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get contract by ID
   */
  async getContractById(id: string): Promise<Contract | null> {
    return prisma.contract.findUnique({
      where: { id },
      include: {
        customer: true,
        quote: {
          include: {
            customer: true,
            items: {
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
    });
  }

  /**
   * Get contracts by tenant
   */
  async getContractsByTenant(tenantId: string, status?: ContractStatus): Promise<Contract[]> {
    return prisma.contract.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Update contract
   */
  async updateContract(id: string, data: UpdateContractData): Promise<Contract> {
    return prisma.contract.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete contract (soft delete by changing status)
   */
  async deleteContract(id: string): Promise<Contract> {
    return prisma.contract.update({
      where: { id },
      data: {
        status: ContractStatus.TERMINATED,
      },
    });
  }
}