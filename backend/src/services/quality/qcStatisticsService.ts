import { PrismaClient, QCStatistics } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateQCStatisticsData {
  tenantId: string;
  reportDate?: Date;
  totalInspections: number;
  passedInspections: number;
  failedInspections: number;
  totalDefects: number;
  criticalDefects: number;
  majorDefects: number;
  minorDefects: number;
  passRate: number;
  defectRate: number;
  avgInspectionTime?: number;
  notes?: string;
}

export interface UpdateQCStatisticsData {
  totalInspections?: number;
  passedInspections?: number;
  failedInspections?: number;
  totalDefects?: number;
  criticalDefects?: number;
  majorDefects?: number;
  minorDefects?: number;
  passRate?: number;
  defectRate?: number;
  avgInspectionTime?: number;
  notes?: string;
}

export class QCStatisticsService {
  /**
   * Create a new QC statistics record
   */
  async createQCStatistics(data: CreateQCStatisticsData): Promise<QCStatistics> {
    return prisma.qCStatistics.create({
      data: {
        tenantId: data.tenantId,
        reportDate: data.reportDate || new Date(),
        totalInspections: data.totalInspections,
        passedInspections: data.passedInspections,
        failedInspections: data.failedInspections,
        totalDefects: data.totalDefects,
        criticalDefects: data.criticalDefects,
        majorDefects: data.majorDefects,
        minorDefects: data.minorDefects,
        passRate: data.passRate,
        defectRate: data.defectRate,
        avgInspectionTime: data.avgInspectionTime,
        notes: data.notes,
      },
    });
  }

  /**
   * Get QC statistics by ID
   */
  async getQCStatisticsById(id: string): Promise<QCStatistics | null> {
    return prisma.qCStatistics.findUnique({
      where: { id },
    });
  }

  /**
   * Get QC statistics by tenant
   */
  async getQCStatisticsByTenant(tenantId: string, startDate?: Date, endDate?: Date): Promise<QCStatistics[]> {
    return prisma.qCStatistics.findMany({
      where: {
        tenantId,
        ...(startDate && { reportDate: { gte: startDate } }),
        ...(endDate && { reportDate: { lte: endDate } }),
      },
      orderBy: {
        reportDate: 'desc',
      },
    });
  }

  /**
   * Get latest QC statistics for tenant
   */
  async getLatestQCStatisticsByTenant(tenantId: string): Promise<QCStatistics | null> {
    return prisma.qCStatistics.findFirst({
      where: { tenantId },
      orderBy: {
        reportDate: 'desc',
      },
    });
  }

  /**
   * Update QC statistics
   */
  async updateQCStatistics(id: string, data: UpdateQCStatisticsData): Promise<QCStatistics> {
    return prisma.qCStatistics.update({
      where: { id },
      data,
    });
  }

  /**
   * Generate QC statistics for a date range
   */
  async generateQCStatistics(tenantId: string, startDate: Date, endDate: Date): Promise<QCStatistics> {
    // Get all QC results in the date range
    const results = await prisma.qCResult.findMany({
      where: {
        tenantId,
        inspectionDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        qcDefects: true,
      },
    });

    // Calculate statistics
    const totalInspections = results.length;
    const passedInspections = results.filter(r => r.resultStatus === 'PASS').length;
    const failedInspections = totalInspections - passedInspections;
    
    // Count defects by severity
    let totalDefects = 0;
    let criticalDefects = 0;
    let majorDefects = 0;
    let minorDefects = 0;
    
    results.forEach(result => {
      result.qcDefects.forEach(defect => {
        totalDefects += defect.quantity;
        
        switch (defect.severity) {
          case 'CRITICAL':
            criticalDefects += defect.quantity;
            break;
          case 'MAJOR':
            majorDefects += defect.quantity;
            break;
          case 'MINOR':
            minorDefects += defect.quantity;
            break;
        }
      });
    });

    const passRate = totalInspections > 0 ? (passedInspections / totalInspections) * 100 : 0;
    const defectRate = totalInspections > 0 ? (failedInspections / totalInspections) * 100 : 0;

    // Create statistics record
    return this.createQCStatistics({
      tenantId,
      reportDate: endDate,
      totalInspections,
      passedInspections,
      failedInspections,
      totalDefects,
      criticalDefects,
      majorDefects,
      minorDefects,
      passRate,
      defectRate,
      notes: `Auto-generated statistics for period ${startDate.toISOString()} to ${endDate.toISOString()}`,
    });
  }
}