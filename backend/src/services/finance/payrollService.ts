import { PrismaClient, Payroll, PayrollStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreatePayrollData {
  employeeId: string;
  payPeriod: string; // Format: YYYY-MM
  basicSalary: number;
  allowances?: number;
  deductions?: number;
  taxDeducted?: number;
  socialSecurity?: number;
  otherDeductions?: number;
  paymentDate?: Date;
  notes?: string;
  processedBy: string;
  tenantId: string;
}

export interface UpdatePayrollData {
  basicSalary?: number;
  allowances?: number;
  deductions?: number;
  taxDeducted?: number;
  socialSecurity?: number;
  otherDeductions?: number;
  paymentDate?: Date;
  status?: PayrollStatus;
  notes?: string;
}

export class PayrollService {
  /**
   * Create a new payroll record
   */
  async createPayroll(data: CreatePayrollData): Promise<Payroll> {
    // Verify employee exists and belongs to tenant
    const employee = await prisma.user.findFirst({
      where: {
        id: data.employeeId,
        tenantId: data.tenantId,
      },
    });

    if (!employee) {
      throw new Error('Employee not found or does not belong to tenant');
    }

    // Verify processor exists and belongs to tenant
    const processor = await prisma.user.findFirst({
      where: {
        id: data.processedBy,
        tenantId: data.tenantId,
      },
    });

    if (!processor) {
      throw new Error('Processor user not found or does not belong to tenant');
    }

    // Calculate derived values
    const grossPay = data.basicSalary + (data.allowances || 0);
    const totalDeductions = (data.deductions || 0) + (data.taxDeducted || 0) + (data.socialSecurity || 0) + (data.otherDeductions || 0);
    const netPay = grossPay - totalDeductions;

    return prisma.payroll.create({
      data: {
        employeeId: data.employeeId,
        payPeriod: data.payPeriod,
        basicSalary: data.basicSalary,
        allowances: data.allowances || 0,
        deductions: data.deductions || 0,
        grossPay,
        netPay,
        taxDeducted: data.taxDeducted || 0,
        socialSecurity: data.socialSecurity || 0,
        otherDeductions: data.otherDeductions || 0,
        paymentDate: data.paymentDate,
        notes: data.notes,
        processedBy: data.processedBy,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get payroll by ID
   */
  async getPayrollById(id: string): Promise<Payroll | null> {
    return prisma.payroll.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        processedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * Get payrolls by tenant
   */
  async getPayrollsByTenant(tenantId: string, status?: PayrollStatus, payPeriod?: string): Promise<Payroll[]> {
    return prisma.payroll.findMany({
      where: {
        tenantId,
        ...(status && { status }),
        ...(payPeriod && { payPeriod }),
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Get payrolls by employee
   */
  async getPayrollsByEmployee(employeeId: string, payPeriod?: string): Promise<Payroll[]> {
    return prisma.payroll.findMany({
      where: {
        employeeId,
        ...(payPeriod && { payPeriod }),
      },
      include: {
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Update payroll
   */
  async updatePayroll(id: string, data: UpdatePayrollData): Promise<Payroll> {
    const payroll = await prisma.payroll.findUnique({
      where: { id },
    });

    if (!payroll) {
      throw new Error('Payroll record not found');
    }

    // Calculate derived values if any salary components are updated
    let grossPay = payroll.grossPay;
    let netPay = payroll.netPay;

    if (
      typeof data.basicSalary !== 'undefined' ||
      typeof data.allowances !== 'undefined' ||
      typeof data.deductions !== 'undefined' ||
      typeof data.taxDeducted !== 'undefined' ||
      typeof data.socialSecurity !== 'undefined' ||
      typeof data.otherDeductions !== 'undefined'
    ) {
      const basicSalary = data.basicSalary ?? payroll.basicSalary;
      const allowances = data.allowances ?? payroll.allowances;
      const deductions = data.deductions ?? payroll.deductions;
      const taxDeducted = data.taxDeducted ?? payroll.taxDeducted;
      const socialSecurity = data.socialSecurity ?? payroll.socialSecurity;
      const otherDeductions = data.otherDeductions ?? payroll.otherDeductions;

      grossPay = basicSalary + allowances;
      const totalDeductions = deductions + taxDeducted + socialSecurity + otherDeductions;
      netPay = grossPay - totalDeductions;
    }

    return prisma.payroll.update({
      where: { id },
      data: {
        ...(typeof data.basicSalary !== 'undefined' && { basicSalary: data.basicSalary }),
        ...(typeof data.allowances !== 'undefined' && { allowances: data.allowances }),
        ...(typeof data.deductions !== 'undefined' && { deductions: data.deductions }),
        ...(typeof data.taxDeducted !== 'undefined' && { taxDeducted: data.taxDeducted }),
        ...(typeof data.socialSecurity !== 'undefined' && { socialSecurity: data.socialSecurity }),
        ...(typeof data.otherDeductions !== 'undefined' && { otherDeductions: data.otherDeductions }),
        grossPay,
        netPay,
        ...(data.paymentDate && { paymentDate: data.paymentDate }),
        ...(data.status && { status: data.status }),
        ...(data.notes && { notes: data.notes }),
      },
    });
  }

  /**
   * Process payroll (calculate amounts and set status to PROCESSED)
   */
  async processPayroll(id: string): Promise<Payroll> {
    const payroll = await prisma.payroll.findUnique({
      where: { id },
    });

    if (!payroll) {
      throw new Error('Payroll record not found');
    }

    // Calculate derived values
    const grossPay = payroll.basicSalary + payroll.allowances;
    const totalDeductions = payroll.deductions + payroll.taxDeducted + payroll.socialSecurity + payroll.otherDeductions;
    const netPay = grossPay - totalDeductions;

    return prisma.payroll.update({
      where: { id },
      data: {
        grossPay,
        netPay,
        status: PayrollStatus.PROCESSED,
      },
    });
  }

  /**
   * Pay payroll (set status to PAID)
   */
  async payPayroll(id: string, paymentDate?: Date): Promise<Payroll> {
    return prisma.payroll.update({
      where: { id },
      data: {
        status: PayrollStatus.PAID,
        paymentDate: paymentDate || new Date(),
      },
    });
  }

  /**
   * Generate payroll for an employee and pay period
   */
  async generatePayrollForEmployee(employeeId: string, payPeriod: string, tenantId: string, processedBy: string): Promise<Payroll> {
    // Check if payroll already exists for this employee and period
    const existingPayroll = await prisma.payroll.findFirst({
      where: {
        employeeId,
        payPeriod,
        tenantId,
      },
    });

    if (existingPayroll) {
      throw new Error('Payroll already exists for this employee and pay period');
    }

    // For now, we'll create a payroll with default values
    // In a real system, you would fetch employee salary details from an employee profile
    return this.createPayroll({
      employeeId,
      payPeriod,
      basicSalary: 5000, // Default value - in real system, fetch from employee profile
      allowances: 500, // Default value
      deductions: 200, // Default value
      taxDeducted: 750, // Default value
      socialSecurity: 300, // Default value
      otherDeductions: 50, // Default value
      processedBy,
      tenantId,
    });
  }
}