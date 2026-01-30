import { PrismaClient, Quote, QuoteItem, QuoteStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateQuoteData {
  quoteNumber: string;
  customerId: string;
  issueDate?: Date;
  expiryDate?: Date;
  subtotal?: number;
  taxAmount?: number;
  totalAmount?: number;
  currency?: string;
  notes?: string;
  terms?: string;
  tenantId: string;
}

export interface UpdateQuoteData {
  status?: QuoteStatus;
  expiryDate?: Date;
  notes?: string;
  terms?: string;
}

export interface CreateQuoteItemData {
  quoteId: string;
  productId: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface UpdateQuoteItemData {
  description?: string;
  quantity?: number;
  unitPrice?: number;
  notes?: string;
}

export class QuoteService {
  /**
   * Create a new quote
   */
  async createQuote(data: CreateQuoteData): Promise<Quote> {
    // Check if quote number is unique
    const existingQuote = await prisma.quote.findUnique({
      where: { quoteNumber: data.quoteNumber },
    });

    if (existingQuote) {
      throw new Error('Quote number already exists');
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

    return prisma.quote.create({
      data: {
        quoteNumber: data.quoteNumber,
        customerId: data.customerId,
        issueDate: data.issueDate || new Date(),
        expiryDate: data.expiryDate,
        subtotal: data.subtotal || 0,
        taxAmount: data.taxAmount || 0,
        totalAmount: data.totalAmount || 0,
        currency: data.currency || 'USD',
        notes: data.notes,
        terms: data.terms,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get quote by ID
   */
  async getQuoteById(id: string): Promise<Quote | null> {
    return prisma.quote.findUnique({
      where: { id },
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
    });
  }

  /**
   * Get quotes by tenant
   */
  async getQuotesByTenant(tenantId: string, status?: QuoteStatus): Promise<Quote[]> {
    return prisma.quote.findMany({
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
   * Update quote
   */
  async updateQuote(id: string, data: UpdateQuoteData): Promise<Quote> {
    return prisma.quote.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete quote (soft delete by changing status)
   */
  async deleteQuote(id: string): Promise<Quote> {
    return prisma.quote.update({
      where: { id },
      data: {
        status: QuoteStatus.DECLINED,
      },
    });
  }

  /**
   * Create a new quote item
   */
  async createQuoteItem(data: CreateQuoteItemData): Promise<QuoteItem> {
    // Verify quote exists and belongs to tenant
    const quote = await prisma.quote.findFirst({
      where: {
        id: data.quoteId,
        tenantId: await this.getQuoteTenantId(data.quoteId),
      },
    });

    if (!quote) {
      throw new Error('Quote not found or does not belong to tenant');
    }

    // Verify product exists and belongs to tenant
    const product = await prisma.product.findFirst({
      where: {
        id: data.productId,
        tenantId: quote.tenantId,
      },
    });

    if (!product) {
      throw new Error('Product not found or does not belong to tenant');
    }

    const totalPrice = data.quantity * data.unitPrice;

    const quoteItem = await prisma.quoteItem.create({
      data: {
        quoteId: data.quoteId,
        productId: data.productId,
        description: data.description,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalPrice,
        notes: data.notes,
      },
    });

    // Update quote totals
    await this.updateQuoteTotals(data.quoteId);

    return quoteItem;
  }

  /**
   * Get quote item by ID
   */
  async getQuoteItemById(id: string): Promise<QuoteItem | null> {
    return prisma.quoteItem.findUnique({
      where: { id },
      include: {
        quote: true,
        product: {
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
   * Update quote item
   */
  async updateQuoteItem(id: string, data: UpdateQuoteItemData): Promise<QuoteItem> {
    const quoteItem = await prisma.quoteItem.findUnique({
      where: { id },
    });

    if (!quoteItem) {
      throw new Error('Quote item not found');
    }

    const quantity = data.quantity ?? quoteItem.quantity;
    const unitPrice = data.unitPrice ?? quoteItem.unitPrice;
    const totalPrice = quantity * unitPrice;

    const updatedItem = await prisma.quoteItem.update({
      where: { id },
      data: {
        ...(data.description && { description: data.description }),
        ...(typeof data.quantity !== 'undefined' && { quantity: data.quantity }),
        ...(typeof data.unitPrice !== 'undefined' && { unitPrice: data.unitPrice }),
        totalPrice,
        ...(data.notes && { notes: data.notes }),
      },
    });

    // Update quote totals
    await this.updateQuoteTotals(quoteItem.quoteId);

    return updatedItem;
  }

  /**
   * Delete quote item
   */
  async deleteQuoteItem(id: string): Promise<QuoteItem> {
    const quoteItem = await prisma.quoteItem.findUnique({
      where: { id },
    });

    if (!quoteItem) {
      throw new Error('Quote item not found');
    }

    const deletedItem = await prisma.quoteItem.delete({
      where: { id },
    });

    // Update quote totals
    await this.updateQuoteTotals(quoteItem.quoteId);

    return deletedItem;
  }

  /**
   * Update quote totals based on items
   */
  private async updateQuoteTotals(quoteId: string): Promise<void> {
    const items = await prisma.quoteItem.findMany({
      where: { quoteId },
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const taxAmount = subtotal * 0.1; // Assuming 10% tax rate
    const totalAmount = subtotal + taxAmount;

    await prisma.quote.update({
      where: { id: quoteId },
      data: {
        subtotal,
        taxAmount,
        totalAmount,
      },
    });
  }

  /**
   * Helper method to get tenant ID for a quote
   */
  private async getQuoteTenantId(quoteId: string): Promise<string> {
    const quote = await prisma.quote.findUnique({
      where: { id: quoteId },
      select: { tenantId: true },
    });

    if (!quote) {
      throw new Error('Quote not found');
    }

    return quote.tenantId;
  }
}