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
exports.TenantAdminService = exports.CreateTenantDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateTenantDto {
}
exports.CreateTenantDto = CreateTenantDto;
let TenantAdminService = class TenantAdminService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createTenant(dto) {
        const tenant = await this.prisma.tenant.create({
            data: {
                name: dto.name,
                code: dto.code,
                schema_name: `tenant_${dto.code.replace(/[^a-zA-Z0-9_]/g, '')}`,
            },
        });
        await this.prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${tenant.schema_name}"`);
        try {
            await this.prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "${tenant.schema_name}"."products" (LIKE "base_tenant"."products" INCLUDING ALL)
        `);
        }
        catch (e) {
            console.warn('Failed to clone tables:', e);
        }
        return tenant;
    }
    async findAll() {
        return this.prisma.tenant.findMany();
    }
};
exports.TenantAdminService = TenantAdminService;
exports.TenantAdminService = TenantAdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TenantAdminService);
//# sourceMappingURL=tenant-admin.service.js.map