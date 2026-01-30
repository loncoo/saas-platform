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
exports.ProcessRouteService = exports.UpdateProcessRouteDto = exports.CreateProcessRouteDto = exports.CreateProcessRouteNodeDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateProcessRouteNodeDto {
}
exports.CreateProcessRouteNodeDto = CreateProcessRouteNodeDto;
class CreateProcessRouteDto {
}
exports.CreateProcessRouteDto = CreateProcessRouteDto;
class UpdateProcessRouteDto {
}
exports.UpdateProcessRouteDto = UpdateProcessRouteDto;
let ProcessRouteService = class ProcessRouteService {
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
        return this.prisma.tenantClient.processRoute.create({
            data: {
                productId: data.productId,
                code: data.code,
                name: data.name,
                version: data.version || '1.0',
                nodes: {
                    create: data.nodes.map(node => (Object.assign({}, node))),
                },
            },
            include: {
                nodes: {
                    orderBy: {
                        sequence: 'asc'
                    }
                },
            },
        });
    }
    async findAll(productId) {
        const where = productId ? { productId } : {};
        return this.prisma.tenantClient.processRoute.findMany({
            where,
            include: {
                product: true,
                nodes: {
                    orderBy: {
                        sequence: 'asc'
                    }
                },
            },
        });
    }
    async findOne(id) {
        const route = await this.prisma.tenantClient.processRoute.findUnique({
            where: { id },
            include: {
                product: true,
                nodes: {
                    orderBy: {
                        sequence: 'asc'
                    }
                },
            },
        });
        if (!route) {
            throw new common_1.NotFoundException(`Process Route with ID ${id} not found`);
        }
        return route;
    }
    async update(id, data) {
        return this.prisma.tenantClient.processRoute.update({
            where: { id },
            data,
        });
    }
    async remove(id) {
        return this.prisma.tenantClient.processRoute.delete({
            where: { id },
        });
    }
};
exports.ProcessRouteService = ProcessRouteService;
exports.ProcessRouteService = ProcessRouteService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProcessRouteService);
//# sourceMappingURL=process-route.service.js.map