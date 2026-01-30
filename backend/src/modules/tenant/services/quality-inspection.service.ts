import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateQualityInspectionDto {
  code: string;
  workOrderId: string;
  type: string; // INCOMING, PROCESS, FINAL
  inspectorId?: string;
  result?: string;
  status?: string; // PASSED, FAILED
}

export class UpdateQualityInspectionDto {
  status?: string;
  result?: string;
}

@Injectable()
export class QualityInspectionService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateQualityInspectionDto) {
    const wo = await this.prisma.tenantClient.workOrder.findUnique({
        where: { id: data.workOrderId }
    });
    if (!wo) throw new NotFoundException('Work Order not found');

    return this.prisma.tenantClient.qualityInspection.create({
      data: {
        code: data.code,
        workOrderId: data.workOrderId,
        type: data.type,
        inspectorId: data.inspectorId,
        result: data.result,
        status: data.status || 'PENDING',
      },
      include: {
          workOrder: true,
          inspector: true
      }
    });
  }

  async findAll(workOrderId?: string) {
    const where = workOrderId ? { workOrderId } : {};
    return this.prisma.tenantClient.qualityInspection.findMany({
        where,
        include: {
            workOrder: true,
            inspector: true
        }
    });
  }

  async update(id: string, data: UpdateQualityInspectionDto) {
      return this.prisma.tenantClient.qualityInspection.update({
          where: { id },
          data
      });
  }
}
