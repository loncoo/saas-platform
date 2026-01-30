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
exports.BomService = exports.UpdateBomDto = exports.CreateBomDto = exports.CreateBomItemDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateBomItemDto {
}
exports.CreateBomItemDto = CreateBomItemDto;
class CreateBomDto {
}
exports.CreateBomDto = CreateBomDto;
class UpdateBomDto {
}
exports.UpdateBomDto = UpdateBomDto;
let BomService = class BomService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const product = await this.prisma.tenantClient.product.findUnique({
            where: { id: data.productId },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID ${data.productId} not found`);
        }
        if (data.items.some(item => item.itemId === data.productId)) {
            throw new common_1.BadRequestException('BOM cannot contain the parent product as a component (circular reference)');
        }
        return this.prisma.tenantClient.bom.create({
            data: {
                productId: data.productId,
                version: data.version || '1.0',
                items: {
                    create: data.items.map(item => ({
                        itemId: item.itemId,
                        quantity: item.quantity,
                        unit: item.unit,
                    })),
                },
            },
            include: {
                items: {
                    include: {
                        item: true,
                    }
                },
            },
        });
    }
    async findAll(productId) {
        const where = productId ? { productId } : {};
        return this.prisma.tenantClient.bom.findMany({
            where,
            include: {
                product: true,
                items: true,
            },
        });
    }
    async findOne(id) {
        const bom = await this.prisma.tenantClient.bom.findUnique({
            where: { id },
            include: {
                product: true,
                items: {
                    include: {
                        item: true,
                    },
                },
            },
        });
        if (!bom) {
            throw new common_1.NotFoundException(`BOM with ID ${id} not found`);
        }
        return bom;
    }
    async update(id, data) {
        return this.prisma.tenantClient.bom.update({
            where: { id },
            data,
        });
    }
    async remove(id) {
        return this.prisma.tenantClient.bom.delete({
            where: { id },
        });
    }
    async addItem(bomId, item) {
        return this.prisma.tenantClient.bomItem.create({
            data: Object.assign({ bomId }, item)
        });
    }
    async removeItem(itemId) {
        return this.prisma.tenantClient.bomItem.delete({
            where: { id: itemId }
        });
    }
};
exports.BomService = BomService;
exports.BomService = BomService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], BomService);
//# sourceMappingURL=bom.service.js.map