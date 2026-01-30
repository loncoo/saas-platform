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
exports.QualityInspectionService = exports.UpdateQualityInspectionDto = exports.CreateQualityInspectionDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateQualityInspectionDto {
}
exports.CreateQualityInspectionDto = CreateQualityInspectionDto;
class UpdateQualityInspectionDto {
}
exports.UpdateQualityInspectionDto = UpdateQualityInspectionDto;
let QualityInspectionService = class QualityInspectionService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        const wo = await this.prisma.tenantClient.workOrder.findUnique({
            where: { id: data.workOrderId }
        });
        if (!wo)
            throw new common_1.NotFoundException('Work Order not found');
        return this.prisma.tenantClient.qualityInspection.create({
            data: {
                code: data.code,
                workOrderId: data.workOrderId,
                type: data.type,
                inspectorId: data.inspectorId,
                result: data.result,
                status: data.status || 'PENDING',
            },
            include: {
                workOrder: true,
                inspector: true
            }
        });
    }
    async findAll(workOrderId) {
        const where = workOrderId ? { workOrderId } : {};
        return this.prisma.tenantClient.qualityInspection.findMany({
            where,
            include: {
                workOrder: true,
                inspector: true
            }
        });
    }
    async update(id, data) {
        return this.prisma.tenantClient.qualityInspection.update({
            where: { id },
            data
        });
    }
};
exports.QualityInspectionService = QualityInspectionService;
exports.QualityInspectionService = QualityInspectionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], QualityInspectionService);
//# sourceMappingURL=quality-inspection.service.js.map