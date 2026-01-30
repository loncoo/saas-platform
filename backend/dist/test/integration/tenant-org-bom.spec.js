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
describe('Tenant Organization & BOM Integration', () => {
    let app;
    let prisma;
    let tenantAdminService;
    const tenantCode = 'integration_org_bom_test';
    const schemaName = 'tenant_integration_org_bom_test';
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
            name: 'Org BOM Test Tenant',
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
    describe('Organization (Department & Employee)', () => {
        let rootDeptId;
        let subDeptId;
        it('should create departments hierarchy', async () => {
            const rootRes = await request(app.getHttpServer())
                .post('/tenant/departments')
                .set('x-tenant-id', tenantCode)
                .send({ name: 'Headquarters' })
                .expect(201);
            rootDeptId = rootRes.body.data.id;
            const subRes = await request(app.getHttpServer())
                .post('/tenant/departments')
                .set('x-tenant-id', tenantCode)
                .send({ name: 'Manufacturing', parentId: rootDeptId })
                .expect(201);
            subDeptId = subRes.body.data.id;
            expect(subRes.body.data.parentId).toBe(rootDeptId);
        });
        it('should create employee in department', async () => {
            const res = await request(app.getHttpServer())
                .post('/tenant/employees')
                .set('x-tenant-id', tenantCode)
                .send({
                code: 'EMP001',
                name: 'John Doe',
                departmentId: subDeptId,
                jobTitle: 'Engineer'
            })
                .expect(201);
            expect(res.body.data.departmentId).toBe(subDeptId);
        });
        it('should get department with hierarchy', async () => {
            const res = await request(app.getHttpServer())
                .get(`/tenant/departments/${rootDeptId}`)
                .set('x-tenant-id', tenantCode)
                .expect(200);
            expect(res.body.data.children).toHaveLength(1);
            expect(res.body.data.children[0].id).toBe(subDeptId);
        });
    });
    describe('BOM Management', () => {
        let parentProductId;
        let componentProductId;
        it('should create products for BOM', async () => {
            const parentRes = await request(app.getHttpServer())
                .post('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .send({ code: 'PROD-FINAL', name: 'Finished Good' })
                .expect(201);
            parentProductId = parentRes.body.data.id;
            const compRes = await request(app.getHttpServer())
                .post('/tenant/products')
                .set('x-tenant-id', tenantCode)
                .send({ code: 'PROD-RAW', name: 'Raw Material' })
                .expect(201);
            componentProductId = compRes.body.data.id;
        });
        it('should create BOM', async () => {
            const res = await request(app.getHttpServer())
                .post('/tenant/boms')
                .set('x-tenant-id', tenantCode)
                .send({
                productId: parentProductId,
                version: '1.0',
                items: [
                    { itemId: componentProductId, quantity: 2, unit: 'PCS' }
                ]
            })
                .expect(201);
            expect(res.body.data.items).toHaveLength(1);
            expect(res.body.data.items[0].itemId).toBe(componentProductId);
            expect(res.body.data.items[0].quantity).toBe("2");
        });
        it('should prevent circular reference in BOM', async () => {
            await request(app.getHttpServer())
                .post('/tenant/boms')
                .set('x-tenant-id', tenantCode)
                .send({
                productId: parentProductId,
                items: [
                    { itemId: parentProductId, quantity: 1 }
                ]
            })
                .expect(400);
        });
    });
});
//# sourceMappingURL=tenant-org-bom.spec.js.map