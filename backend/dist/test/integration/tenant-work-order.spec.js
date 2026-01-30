"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const request = require("supertest");
const prisma_service_1 = require("../../src/prisma/prisma.service");
const tenant_admin_service_1 = require("../../src/modules/platform/services/tenant-admin.service");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("../../src/prisma/prisma.module");
const platform_module_1 = require("../../src/modules/platform/platform.module");
const tenant_module_1 = require("../../src/modules/tenant/tenant.module");
const tenant_middleware_1 = require("../../src/common/middleware/tenant.middleware");
const transform_interceptor_1 = require("../../src/common/interceptors/transform.interceptor");
let TestAppModule = class TestAppModule {
    configure(consumer) {
        consumer.apply(tenant_middleware_1.TenantMiddleware).forRoutes('tenant/*');
    }
};
TestAppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            platform_module_1.PlatformModule,
            tenant_module_1.TenantModule,
        ],
    })
], TestAppModule);
describe('Work Order Integration', () => {
    let app;
    let prisma;
    let tenantAdminService;
    const tenantCode = 'integration_wo_test';
    const schemaName = 'tenant_integration_wo_test';
    beforeAll(async () => {
        const moduleFixture = await testing_1.Test.createTestingModule({
            imports: [TestAppModule],
        }).compile();
        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new common_1.ValidationPipe({ transform: true }));
        app.useGlobalInterceptors(new transform_interceptor_1.TransformInterceptor());
        prisma = moduleFixture.get(prisma_service_1.PrismaService);
        tenantAdminService = moduleFixture.get(tenant_admin_service_1.TenantAdminService);
        await app.init();
        try {
            await prisma.tenant.delete({ where: { code: tenantCode } });
        }
        catch (e) { }
        await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
        await tenantAdminService.createTenant({
            name: 'WO Test Tenant',
            code: tenantCode,
        });
    });
    afterAll(async () => {
        try {
            await prisma.tenant.delete({ where: { code: tenantCode } });
        }
        catch (e) { }
        await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
        await prisma.$disconnect();
        await app.close();
    });
    describe('Work Order Flow', () => {
        let productId;
        let routeId;
        let bomId;
        let customerId;
        let workOrderId;
        it('should create prerequisites (Product, Route, Customer)', async () => {
            const custRes = await request(app.getHttpServer())
                .post('/tenant/customers')
                .set('x-tenant-id', tenantCode)
                .send({ code: 'CUST001', name: 'Acme Corp' })
                .expect(201);
            customerId = custRes.body.data.id;
            const prodRes = await request(app.getHttpServer())
                .post('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .send({ code: 'PROD-WO', name: 'WO Product' })
                .expect(201);
            productId = prodRes.body.data.id;
            const bomRes = await request(app.getHttpServer())
                .post('/tenant/boms')
                .set('x-tenant-id', tenantCode)
                .send({
                productId: productId,
                version: '1.0',
                items: []
            })
                .expect(201);
            bomId = bomRes.body.data.id;
            const routeRes = await request(app.getHttpServer())
                .post('/tenant/process-routes')
                .set('x-tenant-id', tenantCode)
                .send({
                productId: productId,
                code: 'ROUTE-WO',
                name: 'Standard Route',
                nodes: [
                    { sequence: 10, name: 'Step 1', standardTime: 60 },
                    { sequence: 20, name: 'Step 2', standardTime: 120 }
                ]
            })
                .expect(201);
            routeId = routeRes.body.data.id;
        });
        it('should create Work Order (DRAFT)', async () => {
            const res = await request(app.getHttpServer())
                .post('/tenant/work-orders')
                .set('x-tenant-id', tenantCode)
                .send({
                code: 'WO-2023-001',
                productId: productId,
                quantity: 100,
                customerId: customerId,
                routeId: routeId,
                bomId: bomId
            })
                .expect(201);
            expect(res.body.data.status).toBe('DRAFT');
            workOrderId = res.body.data.id;
        });
        it('should release Work Order and generate tasks', async () => {
            const res = await request(app.getHttpServer())
                .patch(`/tenant/work-orders/${workOrderId}/status`)
                .set('x-tenant-id', tenantCode)
                .send({ status: 'RELEASED' })
                .expect(200);
            expect(res.body.data.status).toBe('RELEASED');
            const woRes = await request(app.getHttpServer())
                .get(`/tenant/work-orders/${workOrderId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            const tasks = woRes.body.data.tasks;
            expect(tasks).toHaveLength(2);
            expect(tasks[0].name).toBe('Step 1');
            expect(tasks[0].status).toBe('PENDING');
            expect(tasks[1].sequence).toBe(20);
        });
    });
});
//# sourceMappingURL=tenant-work-order.spec.js.map