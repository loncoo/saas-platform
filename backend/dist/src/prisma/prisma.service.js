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
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const tenant_context_1 = require("../common/context/tenant.context");
let PrismaService = class PrismaService extends client_1.PrismaClient {
    constructor() {
        super({
            log: ['query', 'info', 'warn', 'error'],
        });
    }
    async onModuleInit() {
        await this.$connect();
    }
    async onModuleDestroy() {
        await this.$disconnect();
    }
    get tenantClient() {
        const client = this;
        return this.$extends({
            query: {
                $allModels: {
                    async $allOperations({ model, operation, args, query }) {
                        const schemaName = tenant_context_1.TenantContext.getSchemaName();
                        if (!schemaName) {
                            return query(args);
                        }
                        const prisma = client;
                        if (typeof prisma.$transaction !== 'function') {
                            console.error("prisma.$transaction is not a function. 'this' is:", client);
                            await prisma.$executeRawUnsafe(`SET search_path TO "${schemaName}", "public"`);
                            return query(args);
                        }
                        try {
                            return await prisma.$transaction(async (tx) => {
                                await tx.$executeRawUnsafe(`SET search_path TO "${schemaName}", "public"`);
                                if (tx[model] && typeof tx[model][operation] === 'function') {
                                    return await tx[model][operation](args);
                                }
                                throw new Error(`Cannot execute ${operation} on model ${model}`);
                            }, {
                                maxWait: 5000,
                                timeout: 10000,
                            });
                        }
                        catch (error) {
                            console.error("Transaction failed in tenantClient extension:", error);
                            throw error;
                        }
                    },
                },
            },
        });
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map