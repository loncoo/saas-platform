import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, Module, MiddlewareConsumer, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaService } from '../../src/prisma/prisma.service';
import { TenantAdminService } from '../../src/modules/platform/services/tenant-admin.service';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../src/prisma/prisma.module';
import { PlatformModule } from '../../src/modules/platform/platform.module';
import { TenantModule } from '../../src/modules/tenant/tenant.module';
import { TenantMiddleware } from '../../src/common/middleware/tenant.middleware';
import { TransformInterceptor } from '../../src/common/interceptors/transform.interceptor';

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

describe('Work Order Integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenantAdminService: TenantAdminService;

  const tenantCode = 'integration_wo_test';
  const schemaName = 'tenant_integration_wo_test';
  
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
        name: 'WO Test Tenant',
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

  describe('Work Order Flow', () => {
      let productId: string;
      let routeId: string;
      let bomId: string;
      let customerId: string;
      let workOrderId: string;

      it('should create prerequisites (Product, Route, Customer)', async () => {
          // 1. Customer
          const custRes = await request(app.getHttpServer())
              .post('/tenant/customers')
              .set('x-tenant-id', tenantCode)
              .send({ code: 'CUST001', name: 'Acme Corp' })
              .expect(201);
          customerId = custRes.body.data.id;

          // 2. Product
          const prodRes = await request(app.getHttpServer())
              .post('/tenant/products')
              .set('x-tenant-id', tenantCode)
              .send({ code: 'PROD-WO', name: 'WO Product' })
              .expect(201);
          productId = prodRes.body.data.id;

          // 3. BOM (optional for this test logic, but good practice)
          const bomRes = await request(app.getHttpServer())
              .post('/tenant/boms')
              .set('x-tenant-id', tenantCode)
              .send({ 
                  productId: productId, 
                  version: '1.0', 
                  items: [] // empty items for simplicity
              })
              .expect(201);
          bomId = bomRes.body.data.id;

          // 4. Route (CRITICAL for task generation)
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
                  routeId: routeId, // Explicitly linking route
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

          // Verify Tasks Generated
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
