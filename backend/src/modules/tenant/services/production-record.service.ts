import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateProductionRecordDto {
  workOrderId: string;
  taskId: string;
  employeeId?: string;
  workstationId?: string;
  quantity: number; // Good quantity
  scrapQuantity?: number;
  duration?: number; // Seconds
}

@Injectable()
export class ProductionRecordService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateProductionRecordDto) {
    // 1. Verify Task
    const task = await this.prisma.tenantClient.workOrderTask.findUnique({
        where: { id: data.taskId }
    });
    if (!task) throw new NotFoundException('Task not found');
    if (task.workOrderId !== data.workOrderId) throw new BadRequestException('Task does not belong to this Work Order');

    // 2. Transaction: Create Record + Update Task Status + Update WO Progress (Optional, simplified here)
    return this.prisma.tenantClient.$transaction(async (tx) => {
        // Create Record
        const record = await tx.productionRecord.create({
            data: {
                workOrderId: data.workOrderId,
                taskId: data.taskId,
                employeeId: data.employeeId,
                workstationId: data.workstationId,
                quantity: data.quantity,
                scrapQuantity: data.scrapQuantity || 0,
                duration: data.duration,
                startTime: new Date(), // Simplified: assume record creation is "now"
                endTime: new Date(),
            }
        });

        // Update Task Status (Simple logic: if reported, mark as COMPLETED or IN_PROGRESS)
        // For MVP, let's assume reporting means completion of that quantity. 
        // Real-world logic needs "start" and "stop" actions or partial reporting.
        // Here we just set to IN_PROGRESS if it was PENDING, or keep it.
        if (task.status === 'PENDING') {
            await tx.workOrderTask.update({
                where: { id: task.id },
                data: { 
                    status: 'IN_PROGRESS',
                    startTime: new Date()
                }
            });
        }
        
        return record;
    });
  }

  async findAll(workOrderId?: string) {
    const where = workOrderId ? { workOrderId } : {};
    return this.prisma.tenantClient.productionRecord.findMany({
        where,
        include: {
            task: true,
            employee: true,
            workstation: true
        },
        orderBy: { createdAt: 'desc' }
    });
  }
}
