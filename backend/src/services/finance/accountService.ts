import { PrismaClient, Account, AccountType, NormalBalance } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateAccountData {
  code: string;
  name: string;
  accountType: AccountType;
  description?: string;
  normalBalance: NormalBalance;
  parentId?: string;
  tenantId: string;
}

export interface UpdateAccountData {
  name?: string;
  description?: string;
  normalBalance?: NormalBalance;
  isActive?: boolean;
}

export class AccountService {
  /**
   * Create a new account
   */
  async createAccount(data: CreateAccountData): Promise<Account> {
    // Check if account code is unique
    const existingAccount = await prisma.account.findUnique({
      where: { code: data.code },
    });

    if (existingAccount) {
      throw new Error('Account code already exists');
    }

    // Verify parent account exists and belongs to tenant (if provided)
    if (data.parentId) {
      const parentAccount = await prisma.account.findFirst({
        where: {
          id: data.parentId,
          tenantId: data.tenantId,
        },
      });

      if (!parentAccount) {
        throw new Error('Parent account not found or does not belong to tenant');
      }
    }

    return prisma.account.create({
      data: {
        code: data.code,
        name: data.name,
        accountType: data.accountType,
        description: data.description,
        normalBalance: data.normalBalance,
        parentId: data.parentId,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get account by ID
   */
  async getAccountById(id: string): Promise<Account | null> {
    return prisma.account.findUnique({
      where: { id },
      include: {
        parent: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        children: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });
  }

  /**
   * Get account by code
   */
  async getAccountByCode(code: string): Promise<Account | null> {
    return prisma.account.findUnique({
      where: { code },
    });
  }

  /**
   * Get accounts by tenant
   */
  async getAccountsByTenant(tenantId: string, accountType?: AccountType): Promise<Account[]> {
    return prisma.account.findMany({
      where: {
        tenantId,
        ...(accountType && { accountType }),
      },
      include: {
        parent: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
      orderBy: {
        code: 'asc',
      },
    });
  }

  /**
   * Update account
   */
  async updateAccount(id: string, data: UpdateAccountData): Promise<Account> {
    return prisma.account.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete account (soft delete by setting isActive to false)
   */
  async deleteAccount(id: string): Promise<Account> {
    return prisma.account.update({
      where: { id },
      data: {
        isActive: false,
      },
    });
  }

  /**
   * Get chart of accounts for tenant
   */
  async getChartOfAccounts(tenantId: string): Promise<Account[]> {
    return prisma.account.findMany({
      where: {
        tenantId,
        isActive: true,
      },
      include: {
        parent: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
      orderBy: [
        { code: 'asc' },
      ],
    });
  }
}