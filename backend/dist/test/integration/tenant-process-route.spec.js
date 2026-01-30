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
describe('Tenant Process Route Integration', () => {
    let app;
    let prisma;
    let tenantAdminService;
    const tenantCode = 'integration_route_test';
    const schemaName = 'tenant_integration_route_test';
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
            name: 'Route Test Tenant',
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
    describe('Process Route Management', () => {
        let productId;
        let routeId;
        it('should create product', async () => {
            const res = await request(app.getHttpServer())
                .post('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .send({ code: 'PROD-ROUTE', name: 'Routed Product' })
                .expect(201);
            productId = res.body.data.id;
        });
        it('should create process route', async () => {
            const res = await request(app.getHttpServer())
                .post('/tenant/process-routes')
                .set('x-tenant-id', tenantCode)
                .send({
                productId: productId,
                code: 'ROUTE-001',
                name: 'Standard Route',
                nodes: [
                    { sequence: 10, name: 'Cutting', standardTime: 600 },
                    { sequence: 20, name: 'Assembly', standardTime: 1200 },
                    { sequence: 30, name: 'Painting', standardTime: 1800 }
                ]
            })
                .expect(201);
            expect(res.body.data.nodes).toHaveLength(3);
            expect(res.body.data.nodes[0].sequence).toBe(10);
            routeId = res.body.data.id;
        });
        it('should get route with nodes', async () => {
            const res = await request(app.getHttpServer())
                .get(`/tenant/process-routes/${routeId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            expect(res.body.data.id).toBe(routeId);
            expect(res.body.data.nodes).toHaveLength(3);
            expect(res.body.data.nodes[0].sequence).toBe(10);
            expect(res.body.data.nodes[2].sequence).toBe(30);
        });
        it('should update route header', async () => {
            const res = await request(app.getHttpServer())
                .patch(`/tenant/process-routes/${routeId}`)
                .set('x-tenant-id', tenantCode)
                .send({ name: 'Updated Route Name' })
                .expect(200);
            expect(res.body.data.name).toBe('Updated Route Name');
        });
        it('should delete route', async () => {
            await request(app.getHttpServer())
                .delete(`/tenant/process-routes/${routeId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            await request(app.getHttpServer())
                .get(`/tenant/process-routes/${routeId}`)
                .set('x-tenant-id', tenantCode)
                .expect(404);
        });
    });
});
//# sourceMappingURL=tenant-process-route.spec.js.map