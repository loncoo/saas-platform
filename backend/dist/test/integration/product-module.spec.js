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
describe('Product Module Integration', () => {
    let app;
    let prisma;
    let tenantAdminService;
    const tenantCode = 'integration_product_test';
    const schemaName = 'tenant_integration_product_test';
    let tenantId;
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
        const tenant = await tenantAdminService.createTenant({
            name: 'Product Test Tenant',
            code: tenantCode,
        });
        tenantId = tenant.id;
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
    describe('Product CRUD', () => {
        let productId;
        it('should create a product', async () => {
            const response = await request(app.getHttpServer())
                .post('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .send({
                code: 'P001',
                name: 'Test Product',
                description: 'A test product',
            })
                .expect(201);
            expect(response.body.data).toBeDefined();
            expect(response.body.data.code).toBe('P001');
            productId = response.body.data.id;
        });
        it('should get all products', async () => {
            const response = await request(app.getHttpServer())
                .get('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .expect(200);
            expect(response.body.data).toHaveLength(1);
            expect(response.body.data[0].id).toBe(productId);
        });
        it('should get one product', async () => {
            const response = await request(app.getHttpServer())
                .get(`/tenant/products/${productId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            expect(response.body.data.id).toBe(productId);
        });
        it('should update a product', async () => {
            const response = await request(app.getHttpServer())
                .patch(`/tenant/products/${productId}`)
                .set('x-tenant-id', tenantCode)
                .send({
                name: 'Updated Product',
            })
                .expect(200);
            expect(response.body.data.name).toBe('Updated Product');
        });
        it('should delete a product', async () => {
            await request(app.getHttpServer())
                .delete(`/tenant/products/${productId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            const response = await request(app.getHttpServer())
                .get('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .expect(200);
            expect(response.body.data).toHaveLength(0);
        });
    });
});
//# sourceMappingURL=product-module.spec.js.map