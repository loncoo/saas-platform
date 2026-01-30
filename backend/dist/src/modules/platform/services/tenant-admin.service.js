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
var TenantAdminService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantAdminService = exports.CreateTenantDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const fs = require("fs");
const path = require("path");
class CreateTenantDto {
}
exports.CreateTenantDto = CreateTenantDto;
let TenantAdminService = TenantAdminService_1 = class TenantAdminService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(TenantAdminService_1.name);
    }
    async createTenant(dto) {
        const schemaName = `tenant_${dto.code.replace(/[^a-zA-Z0-9_]/g, '')}`;
        const tenant = await this.prisma.tenant.create({
            data: {
                name: dto.name,
                code: dto.code,
                schema_name: schemaName,
            },
        });
        await this.prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
        try {
            const sqlPath = path.join(process.cwd(), 'src/modules/platform/assets/tenant-init.sql');
            const sqlContent = fs.readFileSync(sqlPath, 'utf-8');
            const statements = sqlContent
                .split(';')
                .map(s => s.trim())
                .filter(s => s.length > 0);
            await this.prisma.$transaction(async (tx) => {
                await tx.$executeRawUnsafe(`SET search_path TO "${schemaName}"`);
                for (const statement of statements) {
                    await tx.$executeRawUnsafe(statement);
                }
            });
            this.logger.log(`Schema ${schemaName} initialized successfully.`);
        }
        catch (e) {
            this.logger.error(`Failed to initialize schema tables for ${schemaName}:`, e);
        }
        return tenant;
    }
    async updateStatus(id, status) {
        return this.prisma.tenant.update({
            where: { id },
            data: { status },
        });
    }
    async findAll() {
        return this.prisma.tenant.findMany();
    }
};
exports.TenantAdminService = TenantAdminService;
exports.TenantAdminService = TenantAdminService = TenantAdminService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TenantAdminService);
//# sourceMappingURL=tenant-admin.service.js.map