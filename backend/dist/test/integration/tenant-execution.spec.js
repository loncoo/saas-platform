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
describe('Execution & Quality Control Integration', () => {
    let app;
    let prisma;
    let tenantAdminService;
    const tenantCode = 'integration_exec_test';
    const schemaName = 'tenant_integration_exec_test';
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
            name: 'Execution Test Tenant',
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
    describe('Production Execution Flow', () => {
        let productId;
        let routeId;
        let workOrderId;
        let taskId;
        it('should setup work order with tasks', async () => {
            const prodRes = await request(app.getHttpServer())
                .post('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .send({ code: 'PROD-EXEC', name: 'Exec Product' })
                .expect(201);
            productId = prodRes.body.data.id;
            const routeRes = await request(app.getHttpServer())
                .post('/tenant/process-routes')
                .set('x-tenant-id', tenantCode)
                .send({
                productId: productId,
                code: 'ROUTE-EXEC',
                name: 'Exec Route',
                nodes: [
                    { sequence: 10, name: 'Assembly', standardTime: 60 }
                ]
            })
                .expect(201);
            routeId = routeRes.body.data.id;
            const woRes = await request(app.getHttpServer())
                .post('/tenant/work-orders')
                .set('x-tenant-id', tenantCode)
                .send({
                code: 'WO-EXEC-001',
                productId: productId,
                quantity: 10,
                routeId: routeId
            })
                .expect(201);
            workOrderId = woRes.body.data.id;
            await request(app.getHttpServer())
                .patch(`/tenant/work-orders/${workOrderId}/status`)
                .set('x-tenant-id', tenantCode)
                .send({ status: 'RELEASED' })
                .expect(200);
            const getWoRes = await request(app.getHttpServer())
                .get(`/tenant/work-orders/${workOrderId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            taskId = getWoRes.body.data.tasks[0].id;
        });
        it('should report production (Feedback)', async () => {
            const res = await request(app.getHttpServer())
                .post('/tenant/production-records')
                .set('x-tenant-id', tenantCode)
                .send({
                workOrderId: workOrderId,
                taskId: taskId,
                quantity: 5,
                duration: 300
            })
                .expect(201);
            expect(res.body.data.quantity).toBe("5");
            const taskRes = await request(app.getHttpServer())
                .get(`/tenant/work-orders/${workOrderId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            const task = taskRes.body.data.tasks.find(t => t.id === taskId);
            expect(task.status).toBe('IN_PROGRESS');
        });
        it('should create quality inspection', async () => {
            const res = await request(app.getHttpServer())
                .post('/tenant/quality-inspections')
                .set('x-tenant-id', tenantCode)
                .send({
                code: 'QC-001',
                workOrderId: workOrderId,
                type: 'PROCESS',
                result: 'Passed visual check',
                status: 'PASSED'
            })
                .expect(201);
            expect(res.body.data.status).toBe('PASSED');
        });
    });
});
//# sourceMappingURL=tenant-execution.spec.js.map