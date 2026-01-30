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
exports.AuditInterceptor = void 0;
const common_1 = require("@nestjs/common");
const operators_1 = require("rxjs/operators");
const prisma_service_1 = require("../../prisma/prisma.service");
let AuditInterceptor = class AuditInterceptor {
    constructor(prisma) {
        this.prisma = prisma;
    }
    intercept(context, next) {
        const request = context.switchToHttp().getRequest();
        const method = request.method;
        const url = request.url;
        if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
            return next.handle();
        }
        return next.handle().pipe((0, operators_1.tap)(async (data) => {
            try {
                const user = request.user;
                const tenantClient = this.prisma.tenantClient;
                let action = 'UNKNOWN';
                if (method === 'POST')
                    action = 'CREATE';
                if (method === 'PUT' || method === 'PATCH')
                    action = 'UPDATE';
                if (method === 'DELETE')
                    action = 'DELETE';
                const parts = url.split('/');
                const module = parts.length > 3 ? parts[3].toUpperCase().replace('-', '_') : 'GENERAL';
                await tenantClient.auditLog.create({
                    data: {
                        action,
                        module,
                        resourceId: (data === null || data === void 0 ? void 0 : data.id) || null,
                        details: JSON.stringify({
                            method,
                            url,
                            body: request.body,
                        }),
                        userId: (user === null || user === void 0 ? void 0 : user.sub) || null,
                        username: (user === null || user === void 0 ? void 0 : user.preferred_username) || (user === null || user === void 0 ? void 0 : user.email) || 'system',
                        ipAddress: request.ip,
                        userAgent: request.headers['user-agent'],
                    }
                });
            }
            catch (error) {
                console.error('Failed to create audit log', error);
            }
        }));
    }
};
exports.AuditInterceptor = AuditInterceptor;
exports.AuditInterceptor = AuditInterceptor = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AuditInterceptor);
//# sourceMappingURL=audit.interceptor.js.map