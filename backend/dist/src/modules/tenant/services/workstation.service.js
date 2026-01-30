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
exports.WorkstationService = exports.UpdateWorkstationDto = exports.CreateWorkstationDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateWorkstationDto {
}
exports.CreateWorkstationDto = CreateWorkstationDto;
class UpdateWorkstationDto {
}
exports.UpdateWorkstationDto = UpdateWorkstationDto;
let WorkstationService = class WorkstationService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        return this.prisma.tenantClient.workstation.create({
            data,
        });
    }
    async findAll() {
        return this.prisma.tenantClient.workstation.findMany({
            include: {
                department: true,
            }
        });
    }
    async findOne(id) {
        const ws = await this.prisma.tenantClient.workstation.findUnique({
            where: { id },
            include: {
                department: true,
            }
        });
        if (!ws) {
            throw new common_1.NotFoundException(`Workstation with ID ${id} not found`);
        }
        return ws;
    }
    async update(id, data) {
        return this.prisma.tenantClient.workstation.update({
            where: { id },
            data,
        });
    }
    async remove(id) {
        return this.prisma.tenantClient.workstation.delete({
            where: { id },
        });
    }
};
exports.WorkstationService = WorkstationService;
exports.WorkstationService = WorkstationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WorkstationService);
//# sourceMappingURL=workstation.service.js.map