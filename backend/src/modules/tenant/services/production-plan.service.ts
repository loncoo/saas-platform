import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateProductionPlanItemDto {
  workOrderId: string;
  scheduledStartDate: Date;
  scheduledEndDate: Date;
}

export class CreateProductionPlanDto {
  code: string;
  name: string;
  startDate: Date;
  endDate: Date;
  items: CreateProductionPlanItemDto[];
}

export class UpdateProductionPlanDto {
  name?: string;
  status?: string;
}

@Injectable()
export class ProductionPlanService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateProductionPlanDto) {
    // Validate Work Orders existence
    for (const item of data.items) {
        const wo = await this.prisma.tenantClient.workOrder.findUnique({
            where: { id: item.workOrderId }
        });
        if (!wo) throw new NotFoundException(`Work Order ${item.workOrderId} not found`);
    }

    return this.prisma.tenantClient.productionPlan.create({
      data: {
        code: data.code,
        name: data.name,
        startDate: data.startDate,
        endDate: data.endDate,
        items: {
            create: data.items.map(item => ({
                workOrderId: item.workOrderId,
                scheduledStartDate: item.scheduledStartDate,
                scheduledEndDate: item.scheduledEndDate
            }))
        }
      },
      include: {
          items: {
              include: {
                  workOrder: true
              }
          }
      }
    });
  }

  async findAll() {
    return this.prisma.tenantClient.productionPlan.findMany({
        include: {
            items: true
        }
    });
  }

  async findOne(id: string) {
    const plan = await this.prisma.tenantClient.productionPlan.findUnique({
      where: { id },
      include: {
          items: {
              include: {
                  workOrder: {
                      include: {
                          product: true
                      }
                  }
              }
          }
      }
    });
    if (!plan) throw new NotFoundException(`Plan with ID ${id} not found`);
    return plan;
  }

  async update(id: string, data: UpdateProductionPlanDto) {
      return this.prisma.tenantClient.productionPlan.update({
          where: { id },
          data
      });
  }
  
  async publish(id: string) {
      return this.update(id, { status: 'PUBLISHED' });
  }
}
