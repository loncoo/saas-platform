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
exports.ProductionPlanService = exports.UpdateProductionPlanDto = exports.CreateProductionPlanDto = exports.CreateProductionPlanItemDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateProductionPlanItemDto {
}
exports.CreateProductionPlanItemDto = CreateProductionPlanItemDto;
class CreateProductionPlanDto {
}
exports.CreateProductionPlanDto = CreateProductionPlanDto;
class UpdateProductionPlanDto {
}
exports.UpdateProductionPlanDto = UpdateProductionPlanDto;
let ProductionPlanService = class ProductionPlanService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        for (const item of data.items) {
            const wo = await this.prisma.tenantClient.workOrder.findUnique({
                where: { id: item.workOrderId }
            });
            if (!wo)
                throw new common_1.NotFoundException(`Work Order ${item.workOrderId} not found`);
        }
        return this.prisma.tenantClient.productionPlan.create({
            data: {
                code: data.code,
                name: data.name,
                startDate: data.startDate,
                endDate: data.endDate,
                items: {
                    create: data.items.map(item => ({
                        workOrderId: item.workOrderId,
                        scheduledStartDate: item.scheduledStartDate,
                        scheduledEndDate: item.scheduledEndDate
                    }))
                }
            },
            include: {
                items: {
                    include: {
                        workOrder: true
                    }
                }
            }
        });
    }
    async findAll() {
        return this.prisma.tenantClient.productionPlan.findMany({
            include: {
                items: true
            }
        });
    }
    async findOne(id) {
        const plan = await this.prisma.tenantClient.productionPlan.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        workOrder: {
                            include: {
                                product: true
                            }
                        }
                    }
                }
            }
        });
        if (!plan)
            throw new common_1.NotFoundException(`Plan with ID ${id} not found`);
        return plan;
    }
    async update(id, data) {
        return this.prisma.tenantClient.productionPlan.update({
            where: { id },
            data
        });
    }
    async publish(id) {
        return this.update(id, { status: 'PUBLISHED' });
    }
};
exports.ProductionPlanService = ProductionPlanService;
exports.ProductionPlanService = ProductionPlanService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductionPlanService);
//# sourceMappingURL=production-plan.service.js.map