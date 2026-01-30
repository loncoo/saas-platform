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
    // 1. Verify Task & Work Order
    const task = await this.prisma.tenantClient.workOrderTask.findUnique({
        where: { id: data.taskId },
        include: { workOrder: true }
    });
    if (!task) throw new NotFoundException('Task not found');
    if (task.workOrderId !== data.workOrderId) throw new BadRequestException('Task does not belong to this Work Order');

    const workOrder = task.workOrder;

    // 2. Transaction: Create Record + Update Task + Inventory Movements
    return this.prisma.tenantClient.$transaction(async (tx) => {
        // A. Create Record
        const record = await tx.productionRecord.create({
            data: {
                workOrderId: data.workOrderId,
                taskId: data.taskId,
                employeeId: data.employeeId,
                workstationId: data.workstationId,
                quantity: data.quantity,
                scrapQuantity: data.scrapQuantity || 0,
                duration: data.duration,
                startTime: new Date(), 
                endTime: new Date(),
            }
        });

        // B. Update Task Status
        if (task.status === 'PENDING') {
            await tx.workOrderTask.update({
                where: { id: task.id },
                data: { 
                    status: 'IN_PROGRESS',
                    startTime: new Date()
                }
            });
        }
        
        // C. Check if this is the Last Task (to trigger Finished Goods Inventory IN)
        // Find all tasks for this WO to determine sequence
        const allTasks = await tx.workOrderTask.findMany({
            where: { workOrderId: workOrder.id },
            orderBy: { sequence: 'desc' }, // Highest sequence first
            take: 1
        });
        
        const isLastTask = allTasks.length > 0 && allTasks[0].id === task.id;

        if (isLastTask) {
            // Find a default warehouse (MVP: just pick the first one)
            const warehouse = await tx.warehouse.findFirst({ where: { status: 'ACTIVE' } });
            if (!warehouse) {
                // Warning: No warehouse found, cannot update inventory. 
                // In production, throw error. For MVP, maybe skip or throw?
                // Let's throw to ensure data integrity.
                throw new BadRequestException('No active warehouse found for inventory update');
            }

            // C.1. Finished Goods IN
            // Create Transaction
            await tx.stockTransaction.create({
                data: {
                    code: `TRX-IN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    type: 'IN', // Production Receipt
                    warehouseId: warehouse.id,
                    productId: workOrder.productId,
                    quantity: data.quantity, // Good quantity only?
                    referenceNo: workOrder.code,
                    notes: 'Production Finished via Work Order',
                }
            });

            // Update/Upsert Inventory
            const inventory = await tx.inventory.findUnique({
                where: {
                    warehouseId_productId: {
                        warehouseId: warehouse.id,
                        productId: workOrder.productId
                    }
                }
            });

            if (inventory) {
                await tx.inventory.update({
                    where: { id: inventory.id },
                    data: { quantity: { increment: Number(data.quantity) } }
                });
            } else {
                await tx.inventory.create({
                    data: {
                        warehouseId: warehouse.id,
                        productId: workOrder.productId,
                        quantity: Number(data.quantity)
                    }
                });
            }
            
            // C.2. Raw Materials OUT (Backflush)
            if (workOrder.bomId) {
                const bomItems = await tx.bomItem.findMany({
                    where: { bomId: workOrder.bomId }
                });

                for (const item of bomItems) {
                    const consumedQty = Number(item.quantity) * Number(data.quantity);
                    
                    // Transaction OUT
                    await tx.stockTransaction.create({
                        data: {
                            code: `TRX-OUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                            type: 'OUT', // Production Consumption
                            warehouseId: warehouse.id, // Assume same warehouse for materials
                            productId: item.itemId,
                            quantity: consumedQty,
                            referenceNo: workOrder.code,
                            notes: 'Backflush Consumption',
                        }
                    });

                    // Update Inventory
                    const matInventory = await tx.inventory.findUnique({
                        where: {
                            warehouseId_productId: {
                                warehouseId: warehouse.id,
                                productId: item.itemId
                            }
                        }
                    });

                    if (matInventory) {
                        await tx.inventory.update({
                            where: { id: matInventory.id },
                            data: { quantity: { decrement: consumedQty } }
                        });
                    } else {
                        // Negative inventory allowed? MVP yes.
                        await tx.inventory.create({
                            data: {
                                warehouseId: warehouse.id,
                                productId: item.itemId,
                                quantity: -consumedQty
                            }
                        });
                    }
                }
            }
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
