import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateWorkOrderDto {
  code: string;
  productId: string;
  quantity: number;
  customerId?: string;
  bomId?: string;
  routeId?: string;
  startDate?: Date;
  dueDate?: Date;
}

export class UpdateWorkOrderDto {
  quantity?: number;
  startDate?: Date;
  dueDate?: Date;
  status?: string; // PLANNED, RELEASED, etc.
}

@Injectable()
export class WorkOrderService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateWorkOrderDto) {
    // 1. Verify Product
    const product = await this.prisma.tenantClient.product.findUnique({
        where: { id: data.productId }
    });
    if (!product) throw new NotFoundException('Product not found');

    // 2. Resolve BOM (if not provided, find default active)
    let bomId = data.bomId;
    if (!bomId) {
        const defaultBom = await this.prisma.tenantClient.bom.findFirst({
            where: { productId: data.productId, isDefault: true, status: 'ACTIVE' }
        });
        bomId = defaultBom?.id;
    }

    // 3. Resolve Route (if not provided, find default active)
    let routeId = data.routeId;
    if (!routeId) {
        const defaultRoute = await this.prisma.tenantClient.processRoute.findFirst({
            where: { productId: data.productId, isDefault: true, status: 'ACTIVE' }
        });
        routeId = defaultRoute?.id;
    }
    
    // Auto-generate code if missing
    let code = data.code;
    if (!code) {
        code = `WO-${Date.now()}`;
    }

    return this.prisma.tenantClient.workOrder.create({
      data: {
        code: code,
        productId: data.productId,
        quantity: data.quantity,
        customerId: data.customerId,
        bomId,
        routeId,
        startDate: data.startDate,
        dueDate: data.dueDate,
        status: 'DRAFT',
      },
    });
  }

  async findAll() {
    return this.prisma.tenantClient.workOrder.findMany({
        include: {
            product: true,
            customer: true,
        }
    });
  }

  async findOne(id: string) {
    const wo = await this.prisma.tenantClient.workOrder.findUnique({
      where: { id },
      include: {
          product: true,
          customer: true,
          bom: true,
          route: true,
          tasks: {
              orderBy: { sequence: 'asc' }
          }
      }
    });
    if (!wo) throw new NotFoundException('Work Order not found');
    return wo;
  }

  async updateStatus(id: string, status: string) {
      const wo = await this.findOne(id);
      
      // State Machine Logic
      if (status === 'RELEASED' && wo.status === 'DRAFT') {
          return this.releaseWorkOrder(wo);
      }
      
      return this.prisma.tenantClient.workOrder.update({
          where: { id },
          data: { status }
      });
  }

  // Core Business Logic: Generate Tasks from Route
  private async releaseWorkOrder(wo: any) {
      if (!wo.routeId) {
          throw new BadRequestException('Cannot release Work Order without a Process Route');
      }

      const route = await this.prisma.tenantClient.processRoute.findUnique({
          where: { id: wo.routeId },
          include: { nodes: true }
      });

      if (!route || route.nodes.length === 0) {
           throw new BadRequestException('Process Route has no nodes');
      }

      // Transaction: Update Status + Create Tasks
      return this.prisma.tenantClient.$transaction(async (tx) => {
          // Create Tasks
          for (const node of route.nodes) {
              await tx.workOrderTask.create({
                  data: {
                      workOrderId: wo.id,
                      sequence: node.sequence,
                      name: node.name,
                      description: node.description,
                      workstationId: node.workstationId,
                      workstationType: node.workstationType,
                      standardTime: node.standardTime,
                      status: 'PENDING',
                  }
              });
          }

          // Update WO Status
          return tx.workOrder.update({
              where: { id: wo.id },
              data: { status: 'RELEASED' }
          });
      });
  }
}
