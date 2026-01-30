import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Module, MiddlewareConsumer, RequestMethod, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaService } from '../../src/prisma/prisma.service';
import { TenantAdminService } from '../../src/modules/platform/services/tenant-admin.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../src/prisma/prisma.module';
import { PlatformModule } from '../../src/modules/platform/platform.module';
import { TenantModule } from '../../src/modules/tenant/tenant.module';
import { TenantMiddleware } from '../../src/common/middleware/tenant.middleware';
import { TransformInterceptor } from '../../src/common/interceptors/transform.interceptor';

// Define a TestAppModule to replicate AppModule structure but exclude AuthModule
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    PlatformModule,
    TenantModule,
  ],
})
class TestAppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('tenant/*');
  }
}

describe('Tenant Organization & BOM Integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenantAdminService: TenantAdminService;

  const tenantCode = 'integration_org_bom_test';
  const schemaName = 'tenant_integration_org_bom_test';
  
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestAppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.useGlobalInterceptors(new TransformInterceptor());
    
    prisma = moduleFixture.get<PrismaService>(PrismaService);
    tenantAdminService = moduleFixture.get<TenantAdminService>(TenantAdminService);
    
    await app.init();

    // Setup Tenant
    try {
        await prisma.tenant.delete({ where: { code: tenantCode } });
    } catch (e) {}
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);

    await tenantAdminService.createTenant({
        name: 'Org BOM Test Tenant',
        code: tenantCode,
    });
  });

  afterAll(async () => {
    // Cleanup
    try {
        await prisma.tenant.delete({ where: { code: tenantCode } });
    } catch (e) {}
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);

    await prisma.$disconnect();
    await app.close();
  });

  describe('Organization (Department & Employee)', () => {
    let rootDeptId: string;
    let subDeptId: string;

    it('should create departments hierarchy', async () => {
      // 1. Create Root Dept
      const rootRes = await request(app.getHttpServer())
        .post('/tenant/departments')
        .set('x-tenant-id', tenantCode)
        .send({ name: 'Headquarters' })
        .expect(201);
      rootDeptId = rootRes.body.data.id;

      // 2. Create Sub Dept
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
      let parentProductId: string;
      let componentProductId: string;

      it('should create products for BOM', async () => {
          // Parent
          const parentRes = await request(app.getHttpServer())
            .post('/tenant/products')
            .set('x-tenant-id', tenantCode)
            .send({ code: 'PROD-FINAL', name: 'Finished Good' })
            .expect(201);
          parentProductId = parentRes.body.data.id;

          // Component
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
          expect(res.body.data.items[0].quantity).toBe("2"); // Decimal returns as string usually in JSON or Prisma Decimal
      });

      it('should prevent circular reference in BOM', async () => {
          // Try to add parent as component to itself
          await request(app.getHttpServer())
            .post('/tenant/boms')
            .set('x-tenant-id', tenantCode)
            .send({
                productId: parentProductId,
                items: [
                    { itemId: parentProductId, quantity: 1 }
                ]
            })
            .expect(400); // BadRequest
      });
  });
});
