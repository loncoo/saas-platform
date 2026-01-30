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
exports.SalesService = exports.UpdateSalesOrderDto = exports.CreateSalesOrderDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateSalesOrderDto {
}
exports.CreateSalesOrderDto = CreateSalesOrderDto;
class UpdateSalesOrderDto {
}
exports.UpdateSalesOrderDto = UpdateSalesOrderDto;
let SalesService = class SalesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const totalAmount = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        return this.prisma.tenantClient.salesOrder.create({
            data: {
                code: data.code || `SO-${Date.now()}`,
                customerId: data.customerId,
                deliveryDate: data.deliveryDate,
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
        return this.prisma.tenantClient.salesOrder.findMany({
            include: {
                customer: true,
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
        const order = await this.prisma.tenantClient.salesOrder.findUnique({
            where: { id },
            include: {
                customer: true,
                items: {
                    include: {
                        product: true
                    }
                }
            },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Sales Order with ID ${id} not found`);
        }
        return order;
    }
    async updateStatus(id, status) {
        const order = await this.findOne(id);
        if (status === 'SHIPPED' && order.status !== 'SHIPPED') {
            return this.shipOrder(order);
        }
        return this.prisma.tenantClient.salesOrder.update({
            where: { id },
            data: { status }
        });
    }
    async shipOrder(order) {
        return this.prisma.tenantClient.$transaction(async (tx) => {
            const warehouse = await tx.warehouse.findFirst({ where: { status: 'ACTIVE' } });
            if (!warehouse) {
                throw new common_1.NotFoundException('No active warehouse found for shipment');
            }
            for (const item of order.items) {
                const inventory = await tx.inventory.findUnique({
                    where: {
                        warehouseId_productId: {
                            warehouseId: warehouse.id,
                            productId: item.productId
                        }
                    }
                });
                if (!inventory || Number(inventory.quantity) < Number(item.quantity)) {
                    throw new Error(`Insufficient stock for product ${item.product.code}`);
                }
                await tx.stockTransaction.create({
                    data: {
                        code: `TRX-OUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                        type: 'OUT',
                        warehouseId: warehouse.id,
                        productId: item.productId,
                        quantity: item.quantity,
                        referenceNo: order.code,
                        notes: 'Sales Order Shipment',
                    }
                });
                await tx.inventory.update({
                    where: { id: inventory.id },
                    data: { quantity: { decrement: Number(item.quantity) } }
                });
            }
            return tx.salesOrder.update({
                where: { id: order.id },
                data: { status: 'SHIPPED' }
            });
        });
    }
    async remove(id) {
        return this.prisma.tenantClient.salesOrder.delete({
            where: { id },
        });
    }
};
exports.SalesService = SalesService;
exports.SalesService = SalesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SalesService);
//# sourceMappingURL=sales.service.js.map