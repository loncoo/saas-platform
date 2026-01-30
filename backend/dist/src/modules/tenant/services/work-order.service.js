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
exports.WorkOrderService = exports.UpdateWorkOrderDto = exports.CreateWorkOrderDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateWorkOrderDto {
}
exports.CreateWorkOrderDto = CreateWorkOrderDto;
class UpdateWorkOrderDto {
}
exports.UpdateWorkOrderDto = UpdateWorkOrderDto;
let WorkOrderService = class WorkOrderService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const product = await this.prisma.tenantClient.product.findUnique({
            where: { id: data.productId }
        });
        if (!product)
            throw new common_1.NotFoundException('Product not found');
        let bomId = data.bomId;
        if (!bomId) {
            const defaultBom = await this.prisma.tenantClient.bom.findFirst({
                where: { productId: data.productId, isDefault: true, status: 'ACTIVE' }
            });
            bomId = defaultBom === null || defaultBom === void 0 ? void 0 : defaultBom.id;
        }
        let routeId = data.routeId;
        if (!routeId) {
            const defaultRoute = await this.prisma.tenantClient.processRoute.findFirst({
                where: { productId: data.productId, isDefault: true, status: 'ACTIVE' }
            });
            routeId = defaultRoute === null || defaultRoute === void 0 ? void 0 : defaultRoute.id;
        }
        return this.prisma.tenantClient.workOrder.create({
            data: {
                code: data.code,
                productId: data.productId,
                quantity: data.quantity,
                customerId: data.customerId,
                bomId,
                routeId,
                startDate: data.startDate,
                dueDate: data.dueDate,
                status: 'DRAFT',
            },
        });
    }
    async findAll() {
        return this.prisma.tenantClient.workOrder.findMany({
            include: {
                product: true,
                customer: true,
            }
        });
    }
    async findOne(id) {
        const wo = await this.prisma.tenantClient.workOrder.findUnique({
            where: { id },
            include: {
                product: true,
                customer: true,
                bom: true,
                route: true,
                tasks: {
                    orderBy: { sequence: 'asc' }
                }
            }
        });
        if (!wo)
            throw new common_1.NotFoundException('Work Order not found');
        return wo;
    }
    async updateStatus(id, status) {
        const wo = await this.findOne(id);
        if (status === 'RELEASED' && wo.status === 'DRAFT') {
            return this.releaseWorkOrder(wo);
        }
        return this.prisma.tenantClient.workOrder.update({
            where: { id },
            data: { status }
        });
    }
    async releaseWorkOrder(wo) {
        if (!wo.routeId) {
            throw new common_1.BadRequestException('Cannot release Work Order without a Process Route');
        }
        const route = await this.prisma.tenantClient.processRoute.findUnique({
            where: { id: wo.routeId },
            include: { nodes: true }
        });
        if (!route || route.nodes.length === 0) {
            throw new common_1.BadRequestException('Process Route has no nodes');
        }
        return this.prisma.tenantClient.$transaction(async (tx) => {
            for (const node of route.nodes) {
                await tx.workOrderTask.create({
                    data: {
                        workOrderId: wo.id,
                        sequence: node.sequence,
                        name: node.name,
                        description: node.description,
                        workstationId: node.workstationId,
                        workstationType: node.workstationType,
                        standardTime: node.standardTime,
                        status: 'PENDING',
                    }
                });
            }
            return tx.workOrder.update({
                where: { id: wo.id },
                data: { status: 'RELEASED' }
            });
        });
    }
};
exports.WorkOrderService = WorkOrderService;
exports.WorkOrderService = WorkOrderService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WorkOrderService);
//# sourceMappingURL=work-order.service.js.map