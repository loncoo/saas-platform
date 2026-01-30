"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductionRecordService = exports.CreateProductionRecordDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateProductionRecordDto {
}
exports.CreateProductionRecordDto = CreateProductionRecordDto;
let ProductionRecordService = class ProductionRecordService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const task = await this.prisma.tenantClient.workOrderTask.findUnique({
            where: { id: data.taskId },
            include: { workOrder: true }
        });
        if (!task)
            throw new common_1.NotFoundException('Task not found');
        if (task.workOrderId !== data.workOrderId)
            throw new common_1.BadRequestException('Task does not belong to this Work Order');
        const workOrder = task.workOrder;
        return this.prisma.tenantClient.$transaction(async (tx) => {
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
            if (task.status === 'PENDING') {
                await tx.workOrderTask.update({
                    where: { id: task.id },
                    data: {
                        status: 'IN_PROGRESS',
                        startTime: new Date()
                    }
                });
            }
            const allTasks = await tx.workOrderTask.findMany({
                where: { workOrderId: workOrder.id },
                orderBy: { sequence: 'desc' },
                take: 1
            });
            const isLastTask = allTasks.length > 0 && allTasks[0].id === task.id;
            if (isLastTask) {
                const warehouse = await tx.warehouse.findFirst({ where: { status: 'ACTIVE' } });
                if (!warehouse) {
                    throw new common_1.BadRequestException('No active warehouse found for inventory update');
                }
                await tx.stockTransaction.create({
                    data: {
                        code: `TRX-IN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                        type: 'IN',
                        warehouseId: warehouse.id,
                        productId: workOrder.productId,
                        quantity: data.quantity,
                        referenceNo: workOrder.code,
                        notes: 'Production Finished via Work Order',
                    }
                });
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
                }
                else {
                    await tx.inventory.create({
                        data: {
                            warehouseId: warehouse.id,
                            productId: workOrder.productId,
                            quantity: Number(data.quantity)
                        }
                    });
                }
                if (workOrder.bomId) {
                    const bomItems = await tx.bomItem.findMany({
                        where: { bomId: workOrder.bomId }
                    });
                    for (const item of bomItems) {
                        const consumedQty = Number(item.quantity) * Number(data.quantity);
                        await tx.stockTransaction.create({
                            data: {
                                code: `TRX-OUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                                type: 'OUT',
                                warehouseId: warehouse.id,
                                productId: item.itemId,
                                quantity: consumedQty,
                                referenceNo: workOrder.code,
                                notes: 'Backflush Consumption',
                            }
                        });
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
                        }
                        else {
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
    async findAll(workOrderId) {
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
};
exports.ProductionRecordService = ProductionRecordService;
exports.ProductionRecordService = ProductionRecordService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductionRecordService);
//# sourceMappingURL=production-record.service.js.map