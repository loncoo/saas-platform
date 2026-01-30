"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const tenant_admin_service_1 = require("../../src/modules/platform/services/tenant-admin.service");
const prisma_service_1 = require("../../src/prisma/prisma.service");
const app_module_1 = require("../../src/app.module");
describe('Platform Admin Integration', () => {
    let app;
    let service;
    let prisma;
    beforeAll(async () => {
        const moduleFixture = await testing_1.Test.createTestingModule({
            imports: [app_module_1.AppModule],
        }).compile();
        app = moduleFixture.createNestApplication();
        service = moduleFixture.get(tenant_admin_service_1.TenantAdminService);
        prisma = moduleFixture.get(prisma_service_1.PrismaService);
        await app.init();
    });
    afterAll(async () => {
        await prisma.$disconnect();
        await app.close();
    });
    describe('createTenant', () => {
        const tenantCode = 'integration_test_platform';
        const schemaName = 'tenant_integration_test_platform';
        it('should create a tenant and initialize schema', async () => {
            try {
                await prisma.tenant.delete({ where: { code: tenantCode } });
            }
            catch (e) { }
            await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
            const result = await service.createTenant({
                name: 'Integration Test Tenant',
                code: tenantCode,
            });
            expect(result).toBeDefined();
            expect(result.code).toBe(tenantCode);
            expect(result.schema_name).toBe(schemaName);
            const schemaCheck = await prisma.$queryRaw `
        SELECT schema_name FROM information_schema.schemata WHERE schema_name = ${schemaName}
      `;
            expect(schemaCheck).toHaveLength(1);
            const tableCheck = await prisma.$queryRaw `
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = ${schemaName} AND table_name = 'products'
      `;
            expect(tableCheck).toHaveLength(1);
        });
    });
});
//# sourceMappingURL=platform-admin.spec.js.map