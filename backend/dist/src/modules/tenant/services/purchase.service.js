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
exports.PurchaseService = exports.UpdatePurchaseOrderDto = exports.CreatePurchaseOrderDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreatePurchaseOrderDto {
}
exports.CreatePurchaseOrderDto = CreatePurchaseOrderDto;
class UpdatePurchaseOrderDto {
}
exports.UpdatePurchaseOrderDto = UpdatePurchaseOrderDto;
let PurchaseService = class PurchaseService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const totalAmount = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        return this.prisma.tenantClient.purchaseOrder.create({
            data: {
                code: data.code || `PO-${Date.now()}`,
                supplierId: data.supplierId,
                expectedDeliveryDate: data.expectedDeliveryDate,
                notes: data.notes,
                totalAmount,
                items: {
                    create: data.items.map(item => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        totalPrice: item.quantity * item.unitPrice,
                        notes: item.notes,
                    })),
                },
            },
            include: {
                items: true,
            }
        });
    }
    async findAll() {
        return this.prisma.tenantClient.purchaseOrder.findMany({
            include: {
                supplier: true,
                items: {
                    include: {
                        product: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
    }
    async findOne(id) {
        const order = await this.prisma.tenantClient.purchaseOrder.findUnique({
            where: { id },
            include: {
                supplier: true,
                items: {
                    include: {
                        product: true
                    }
                }
            },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Purchase Order with ID ${id} not found`);
        }
        return order;
    }
    async updateStatus(id, status) {
        const order = await this.findOne(id);
        if (status === 'RECEIVED' && order.status !== 'RECEIVED') {
            return this.receiveOrder(order);
        }
        return this.prisma.tenantClient.purchaseOrder.update({
            where: { id },
            data: { status }
        });
    }
    async receiveOrder(order) {
        return this.prisma.tenantClient.$transaction(async (tx) => {
            const warehouse = await tx.warehouse.findFirst({ where: { status: 'ACTIVE' } });
            if (!warehouse) {
                throw new common_1.NotFoundException('No active warehouse found for receipt');
            }
            for (const item of order.items) {
                await tx.stockTransaction.create({
                    data: {
                        code: `TRX-IN-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                        type: 'IN',
                        warehouseId: warehouse.id,
                        productId: item.productId,
                        quantity: item.quantity,
                        referenceNo: order.code,
                        notes: 'Purchase Order Receipt',
                    }
                });
                const inventory = await tx.inventory.findUnique({
                    where: {
                        warehouseId_productId: {
                            warehouseId: warehouse.id,
                            productId: item.productId
                        }
                    }
                });
                if (inventory) {
                    await tx.inventory.update({
                        where: { id: inventory.id },
                        data: { quantity: { increment: Number(item.quantity) } }
                    });
                }
                else {
                    await tx.inventory.create({
                        data: {
                            warehouseId: warehouse.id,
                            productId: item.productId,
                            quantity: Number(item.quantity)
                        }
                    });
                }
                await tx.purchaseOrderItem.update({
                    where: { id: item.id },
                    data: { receivedQuantity: item.quantity }
                });
            }
            return tx.purchaseOrder.update({
                where: { id: order.id },
                data: { status: 'RECEIVED' }
            });
        });
    }
    async remove(id) {
        return this.prisma.tenantClient.purchaseOrder.delete({
            where: { id },
        });
    }
};
exports.PurchaseService = PurchaseService;
exports.PurchaseService = PurchaseService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PurchaseService);
//# sourceMappingURL=purchase.service.js.map