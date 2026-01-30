import { PrismaClient, WorkOrder, Product, Operation, Report, WorkOrderStatus, OperationStatus, ReportStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateWorkOrderData {
  orderNumber: string;
  productId: string;
  quantity: number;
  unit?: string;
  priority?: Priority;
  scheduledStart?: Date;
  scheduledEnd?: Date;
  notes?: string;
  tenantId: string;
}

export interface UpdateWorkOrderData {
  quantity?: number;
  status?: WorkOrderStatus;
  priority?: Priority;
  scheduledStart?: Date;
  scheduledEnd?: Date;
  actualStart?: Date;
  actualEnd?: Date;
  notes?: string;
}

export interface CreateOperationData {
  workOrderId: string;
  name: string;
  description?: string;
  sequence: number;
  estimatedTime?: number;
  assignedTo?: string;
  tenantId: string;
}

export interface UpdateOperationData {
  name?: string;
  description?: string;
  sequence?: number;
  estimatedTime?: number;
  actualTime?: number;
  status?: OperationStatus;
  assignedTo?: string;
  startedAt?: Date;
  completedAt?: Date;
  notes?: string;
}

export interface CreateReportData {
  workOrderId: string;
  reportedBy: string;
  quantityProduced: number;
  quantityRejected?: number;
  startTime?: Date;
  endTime?: Date;
  notes?: string;
  tenantId: string;
}

export interface UpdateReportData {
  quantityProduced?: number;
  quantityRejected?: number;
  startTime?: Date;
  endTime?: Date;
  notes?: string;
  status?: ReportStatus;
}

export class ProductionService {
  /**
   * Create a new work order
   */
  async createWorkOrder(data: CreateWorkOrderData): Promise<WorkOrder> {
    // Verify product exists and belongs to tenant
    const product = await prisma.product.findFirst({
      where: {
        id: data.productId,
        tenantId: data.tenantId,
      },
    });

    if (!product) {
      throw new Error('Product not found or does not belong to tenant');
    }

    // Check if order number is unique
    const existingOrder = await prisma.workOrder.findUnique({
      where: { orderNumber: data.orderNumber },
    });

    if (existingOrder) {
      throw new Error('Work order number already exists');
    }

    return prisma.workOrder.create({
      data: {
        orderNumber: data.orderNumber,
        productId: data.productId,
        quantity: data.quantity,
        unit: data.unit || 'EA',
        priority: data.priority || Priority.MEDIUM,
        scheduledStart: data.scheduledStart,
        scheduledEnd: data.scheduledEnd,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get work order by ID
   */
  async getWorkOrderById(id: string): Promise<WorkOrder | null> {
    return prisma.workOrder.findUnique({
      where: { id },
      include: {
        product: true,
        operations: {
          include: {
            assignedUser: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
          orderBy: {
            sequence: 'asc',
          },
        },
        reports: {
          include: {
            reportedByUser: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Get work orders by tenant
   */
  async getWorkOrdersByTenant(tenantId: string, status?: WorkOrderStatus): Promise<WorkOrder[]> {
    return prisma.workOrder.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        product: {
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
   * Update work order
   */
  async updateWorkOrder(id: string, data: UpdateWorkOrderData): Promise<WorkOrder> {
    return prisma.workOrder.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete work order (soft delete by changing status)
   */
  async deleteWorkOrder(id: string): Promise<WorkOrder> {
    return prisma.workOrder.update({
      where: { id },
      data: {
        status: WorkOrderStatus.CANCELLED,
      },
    });
  }

  /**
   * Create a new operation for a work order
   */
  async createOperation(data: CreateOperationData): Promise<Operation> {
    // Verify work order exists and belongs to tenant
    const workOrder = await prisma.workOrder.findFirst({
      where: {
        id: data.workOrderId,
        tenantId: data.tenantId,
      },
    });

    if (!workOrder) {
      throw new Error('Work order not found or does not belong to tenant');
    }

    // Verify assigned user exists and belongs to tenant (if provided)
    if (data.assignedTo) {
      const user = await prisma.user.findFirst({
        where: {
          id: data.assignedTo,
          tenantId: data.tenantId,
        },
      });

      if (!user) {
        throw new Error('Assigned user not found or does not belong to tenant');
      }
    }

    return prisma.operation.create({
      data: {
        workOrderId: data.workOrderId,
        name: data.name,
        description: data.description,
        sequence: data.sequence,
        estimatedTime: data.estimatedTime,
        assignedTo: data.assignedTo,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get operation by ID
   */
  async getOperationById(id: string): Promise<Operation | null> {
    return prisma.operation.findUnique({
      where: { id },
      include: {
        workOrder: {
          include: {
            product: true,
          },
        },
        assignedUser: true,
      },
    });
  }

  /**
   * Update operation
   */
  async updateOperation(id: string, data: UpdateOperationData): Promise<Operation> {
    return prisma.operation.update({
      where: { id },
      data,
    });
  }

  /**
   * Create a new production report
   */
  async createReport(data: CreateReportData): Promise<Report> {
    // Verify work order exists and belongs to tenant
    const workOrder = await prisma.workOrder.findFirst({
      where: {
        id: data.workOrderId,
        tenantId: data.tenantId,
      },
    });

    if (!workOrder) {
      throw new Error('Work order not found or does not belong to tenant');
    }

    // Verify reporter user exists and belongs to tenant
    const user = await prisma.user.findFirst({
      where: {
        id: data.reportedBy,
        tenantId: data.tenantId,
      },
    });

    if (!user) {
      throw new Error('Reporter user not found or does not belong to tenant');
    }

    return prisma.report.create({
      data: {
        workOrderId: data.workOrderId,
        reportedBy: data.reportedBy,
        quantityProduced: data.quantityProduced,
        quantityRejected: data.quantityRejected,
        startTime: data.startTime,
        endTime: data.endTime,
        notes: data.notes,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get report by ID
   */
  async getReportById(id: string): Promise<Report | null> {
    return prisma.report.findUnique({
      where: { id },
      include: {
        workOrder: {
          include: {
            product: true,
          },
        },
        reportedByUser: true,
      },
    });
  }

  /**
   * Update report
   */
  async updateReport(id: string, data: UpdateReportData): Promise<Report> {
    return prisma.report.update({
      where: { id },
      data,
    });
  }

  /**
   * Get reports by work order
   */
  async getReportsByWorkOrder(workOrderId: string): Promise<Report[]> {
    return prisma.report.findMany({
      where: { workOrderId },
      include: {
        reportedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        reportDate: 'desc',
      },
    });
  }

  /**
   * Start a work order
   */
  async startWorkOrder(id: string): Promise<WorkOrder> {
    return prisma.workOrder.update({
      where: { id },
      data: {
        status: WorkOrderStatus.IN_PROGRESS,
        actualStart: new Date(),
      },
    });
  }

  /**
   * Complete a work order
   */
  async completeWorkOrder(id: string): Promise<WorkOrder> {
    return prisma.workOrder.update({
      where: { id },
      data: {
        status: WorkOrderStatus.COMPLETED,
        actualEnd: new Date(),
      },
    });
  }

  /**
   * Start an operation
   */
  async startOperation(id: string): Promise<Operation> {
    return prisma.operation.update({
      where: { id },
      data: {
        status: OperationStatus.IN_PROGRESS,
        startedAt: new Date(),
      },
    });
  }

  /**
   * Complete an operation
   */
  async completeOperation(id: string): Promise<Operation> {
    return prisma.operation.update({
      where: { id },
      data: {
        status: OperationStatus.COMPLETED,
        completedAt: new Date(),
      },
    });
  }
}