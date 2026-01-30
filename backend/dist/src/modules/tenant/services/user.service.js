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
exports.UserService = exports.UpdateUserDto = exports.CreateUserDto = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
class CreateUserDto {
}
exports.CreateUserDto = CreateUserDto;
class UpdateUserDto {
}
exports.UpdateUserDto = UpdateUserDto;
let UserService = class UserService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(data) {
        try {
            return await this.prisma.tenantClient.user.create({
                data,
            });
        }
        catch (error) {
            if (error.code === 'P2002') {
                throw new common_1.ConflictException('Username or Email already exists');
            }
            throw error;
        }
    }
    async findAll() {
        return this.prisma.tenantClient.user.findMany({
            include: {
                employee: true,
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
    }
    async findOne(id) {
        const user = await this.prisma.tenantClient.user.findUnique({
            where: { id },
            include: {
                employee: true,
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        });
        if (!user) {
            throw new common_1.NotFoundException(`User with ID ${id} not found`);
        }
        return user;
    }
    async update(id, data) {
        return this.prisma.tenantClient.user.update({
            where: { id },
            data,
        });
    }
    async remove(id) {
        return this.prisma.tenantClient.user.delete({
            where: { id },
        });
    }
    async assignRoles(userId, roleIds) {
        await this.findOne(userId);
        await this.prisma.tenantClient.userRole.deleteMany({
            where: { userId },
        });
        const userRoles = roleIds.map((roleId) => ({
            userId,
            roleId,
        }));
        return this.prisma.tenantClient.userRole.createMany({
            data: userRoles,
        });
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UserService);
//# sourceMappingURL=user.service.js.map