import { PrismaClient, JournalEntry, JournalEntryStatus, JournalEntryLine } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateJournalEntryData {
  description: string;
  referenceNumber?: string;
  totalDebit: number;
  totalCredit: number;
  currency?: string;
  tenantId: string;
}

export interface UpdateJournalEntryData {
  description?: string;
  referenceNumber?: string;
  status?: JournalEntryStatus;
}

export interface CreateJournalEntryLineData {
  journalEntryId: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  debitAmount: number;
  creditAmount: number;
  description?: string;
  referenceNumber?: string;
  tenantId: string;
}

export interface UpdateJournalEntryLineData {
  debitAmount?: number;
  creditAmount?: number;
  description?: string;
  referenceNumber?: string;
}

export class JournalEntryService {
  /**
   * Create a new journal entry
   */
  async createJournalEntry(data: CreateJournalEntryData): Promise<JournalEntry> {
    // Generate a unique entry number
    const entryNumber = `JE-${Date.now()}`;

    return prisma.journalEntry.create({
      data: {
        entryNumber,
        description: data.description,
        referenceNumber: data.referenceNumber,
        totalDebit: data.totalDebit,
        totalCredit: data.totalCredit,
        currency: data.currency || 'USD',
        postedBy: data.tenantId, // This should be the actual user ID, but we'll use tenantId for now
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get journal entry by ID
   */
  async getJournalEntryById(id: string): Promise<JournalEntry | null> {
    return prisma.journalEntry.findUnique({
      where: { id },
      include: {
        postedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        lines: {
          include: {
            account: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Get journal entries by tenant
   */
  async getJournalEntriesByTenant(tenantId: string, status?: JournalEntryStatus): Promise<JournalEntry[]> {
    return prisma.journalEntry.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        postedByUser: {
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
   * Update journal entry
   */
  async updateJournalEntry(id: string, data: UpdateJournalEntryData): Promise<JournalEntry> {
    return prisma.journalEntry.update({
      where: { id },
      data,
    });
  }

  /**
   * Post journal entry (change status to POSTED)
   */
  async postJournalEntry(id: string, postedBy: string): Promise<JournalEntry> {
    return prisma.journalEntry.update({
      where: { id },
      data: {
        status: JournalEntryStatus.POSTED,
        postedBy,
        postedAt: new Date(),
      },
    });
  }

  /**
   * Create a new journal entry line
   */
  async createJournalEntryLine(data: CreateJournalEntryLineData): Promise<JournalEntryLine> {
    // Verify journal entry exists and belongs to tenant
    const journalEntry = await prisma.journalEntry.findFirst({
      where: {
        id: data.journalEntryId,
        tenantId: data.tenantId,
      },
    });

    if (!journalEntry) {
      throw new Error('Journal entry not found or does not belong to tenant');
    }

    // Verify account exists and belongs to tenant
    const account = await prisma.account.findFirst({
      where: {
        id: data.accountId,
        tenantId: data.tenantId,
      },
    });

    if (!account) {
      throw new Error('Account not found or does not belong to tenant');
    }

    const line = await prisma.journalEntryLine.create({
      data: {
        journalEntryId: data.journalEntryId,
        accountId: data.accountId,
        accountCode: data.accountCode,
        accountName: data.accountName,
        debitAmount: data.debitAmount,
        creditAmount: data.creditAmount,
        description: data.description,
        referenceNumber: data.referenceNumber,
        tenantId: data.tenantId,
      },
    });

    // Update journal entry totals
    await this.updateJournalEntryTotals(data.journalEntryId);

    return line;
  }

  /**
   * Get journal entry line by ID
   */
  async getJournalEntryLineById(id: string): Promise<JournalEntryLine | null> {
    return prisma.journalEntryLine.findUnique({
      where: { id },
      include: {
        journalEntry: true,
        account: {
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
   * Update journal entry line
   */
  async updateJournalEntryLine(id: string, data: UpdateJournalEntryLineData): Promise<JournalEntryLine> {
    const line = await prisma.journalEntryLine.findUnique({
      where: { id },
    });

    if (!line) {
      throw new Error('Journal entry line not found');
    }

    const updatedLine = await prisma.journalEntryLine.update({
      where: { id },
      data: {
        ...(typeof data.debitAmount !== 'undefined' && { debitAmount: data.debitAmount }),
        ...(typeof data.creditAmount !== 'undefined' && { creditAmount: data.creditAmount }),
        ...(data.description && { description: data.description }),
        ...(data.referenceNumber && { referenceNumber: data.referenceNumber }),
      },
    });

    // Update journal entry totals
    await this.updateJournalEntryTotals(line.journalEntryId);

    return updatedLine;
  }

  /**
   * Delete journal entry line
   */
  async deleteJournalEntryLine(id: string): Promise<JournalEntryLine> {
    const line = await prisma.journalEntryLine.findUnique({
      where: { id },
    });

    if (!line) {
      throw new Error('Journal entry line not found');
    }

    const deletedLine = await prisma.journalEntryLine.delete({
      where: { id },
    });

    // Update journal entry totals
    await this.updateJournalEntryTotals(line.journalEntryId);

    return deletedLine;
  }

  /**
   * Update journal entry totals based on lines
   */
  private async updateJournalEntryTotals(journalEntryId: string): Promise<void> {
    const lines = await prisma.journalEntryLine.findMany({
      where: { journalEntryId },
    });

    const totalDebit = lines.reduce((sum, line) => sum + line.debitAmount, 0);
    const totalCredit = lines.reduce((sum, line) => sum + line.creditAmount, 0);

    await prisma.journalEntry.update({
      where: { id: journalEntryId },
      data: {
        totalDebit,
        totalCredit,
      },
    });
  }

  /**
   * Validate journal entry balances (debits must equal credits)
   */
  async validateJournalEntryBalances(journalEntryId: string): Promise<boolean> {
    const entry = await prisma.journalEntry.findUnique({
      where: { id: journalEntryId },
      include: {
        lines: true,
      },
    });

    if (!entry) {
      throw new Error('Journal entry not found');
    }

    const totalDebit = entry.lines.reduce((sum, line) => sum + line.debitAmount, 0);
    const totalCredit = entry.lines.reduce((sum, line) => sum + line.creditAmount, 0);

    // Allow for small rounding differences
    return Math.abs(totalDebit - totalCredit) < 0.01;
  }
}