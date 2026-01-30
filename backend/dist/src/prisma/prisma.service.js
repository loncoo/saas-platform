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
const tenant_client_1 = require("../generated/tenant-client");
const tenant_context_1 = require("../common/context/tenant.context");
let PrismaService = class PrismaService extends client_1.PrismaClient {
    constructor() {
        super({
            log: ['query', 'info', 'warn', 'error'],
        });
        this._tenantClients = new Map();
    }
    async onModuleInit() {
        await this.$connect();
    }
    async onModuleDestroy() {
        await this.$disconnect();
        for (const client of this._tenantClients.values()) {
            await client.$disconnect();
        }
        this._tenantClients.clear();
    }
    get tenantClient() {
        const schemaName = tenant_context_1.TenantContext.getSchemaName();
        if (!schemaName) {
            return this.getOrConnectTenantClient('public');
        }
        return this.getOrConnectTenantClient(schemaName);
    }
    getOrConnectTenantClient(schemaName) {
        if (this._tenantClients.has(schemaName)) {
            return this._tenantClients.get(schemaName);
        }
        const dbUrl = process.env.DATABASE_URL;
        const url = new URL(dbUrl);
        url.searchParams.set('schema', schemaName);
        const client = new tenant_client_1.PrismaClient({
            datasources: {
                db: {
                    url: url.toString()
                }
            },
            log: ['query', 'info', 'warn', 'error']
        });
        this._tenantClients.set(schemaName, client);
        return client;
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map