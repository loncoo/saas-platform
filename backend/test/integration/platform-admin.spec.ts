import { Test, TestingModule } from '@nestjs/testing';
import { TenantAdminService } from '../../src/modules/platform/services/tenant-admin.service';
import { PrismaService } from '../../src/prisma/prisma.service';
import { AppModule } from '../../src/app.module';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';

describe('Platform Admin Integration', () => {
  let app: INestApplication;
  let service: TenantAdminService;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    service = moduleFixture.get<TenantAdminService>(TenantAdminService);
    prisma = moduleFixture.get<PrismaService>(PrismaService);
    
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
      // Clean up first
      try {
        await prisma.tenant.delete({ where: { code: tenantCode } });
      } catch (e) {}
      await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);

      // Act
      const result = await service.createTenant({
        name: 'Integration Test Tenant',
        code: tenantCode,
      });

      // Assert Tenant Record
      expect(result).toBeDefined();
      expect(result.code).toBe(tenantCode);
      expect(result.schema_name).toBe(schemaName);

      // Assert Schema Exists
      const schemaCheck = await prisma.$queryRaw`
        SELECT schema_name FROM information_schema.schemata WHERE schema_name = ${schemaName}
      `;
      expect(schemaCheck).toHaveLength(1);

      // Assert Tables Exist in Schema (products table from tenant-init.sql)
      // We need to use raw query because we can't easily switch search_path for the main client here without transaction
      // But we can check information_schema
      const tableCheck = await prisma.$queryRaw`
        SELECT table_name FROM information_schema.tables 
        WHERE table_schema = ${schemaName} AND table_name = 'products'
      `;
      expect(tableCheck).toHaveLength(1);
    });
  });
});
