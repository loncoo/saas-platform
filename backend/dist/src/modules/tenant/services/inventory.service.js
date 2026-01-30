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
exports.InventoryService = exports.CreateStockTransactionDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateStockTransactionDto {
}
exports.CreateStockTransactionDto = CreateStockTransactionDto;
let InventoryService = class InventoryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(warehouseId, productId) {
        const where = {};
        if (warehouseId)
            where.warehouseId = warehouseId;
        if (productId)
            where.productId = productId;
        return this.prisma.tenantClient.inventory.findMany({
            where,
            include: {
                warehouse: true,
                product: true,
            },
        });
    }
    async getTransactions(warehouseId, productId) {
        const where = {};
        if (warehouseId)
            where.warehouseId = warehouseId;
        if (productId)
            where.productId = productId;
        return this.prisma.tenantClient.stockTransaction.findMany({
            where,
            include: {
                warehouse: true,
                product: true,
            },
            orderBy: {
                createdAt: 'desc'
            }
        });
    }
    async createTransaction(data) {
        return this.prisma.$transaction(async (tx) => {
            const client = this.prisma.tenantClient;
            const transaction = await client.stockTransaction.create({
                data: {
                    code: `TRX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                    type: data.type,
                    warehouseId: data.warehouseId,
                    productId: data.productId,
                    quantity: data.quantity,
                    referenceNo: data.referenceNo,
                    operator: data.operator,
                    notes: data.notes,
                }
            });
            let inventory = await client.inventory.findUnique({
                where: {
                    warehouseId_productId: {
                        warehouseId: data.warehouseId,
                        productId: data.productId
                    }
                }
            });
            if (!inventory) {
                inventory = await client.inventory.create({
                    data: {
                        warehouseId: data.warehouseId,
                        productId: data.productId,
                        quantity: 0
                    }
                });
            }
            let change = 0;
            if (data.type === 'IN' || data.type === 'ADJUSTMENT_ADD') {
                change = Number(data.quantity);
            }
            else if (data.type === 'OUT' || data.type === 'ADJUSTMENT_SUB') {
                change = -Number(data.quantity);
            }
            else {
            }
            if (change < 0 && Number(inventory.quantity) + change < 0) {
                throw new common_1.BadRequestException('Insufficient stock');
            }
            await client.inventory.update({
                where: { id: inventory.id },
                data: {
                    quantity: {
                        increment: change
                    }
                }
            });
            return transaction;
        });
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map