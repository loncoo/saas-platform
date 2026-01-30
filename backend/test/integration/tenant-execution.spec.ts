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

describe('Execution & Quality Control Integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenantAdminService: TenantAdminService;

  const tenantCode = 'integration_exec_test';
  const schemaName = 'tenant_integration_exec_test';
  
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
        name: 'Execution Test Tenant',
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

  describe('Production Execution Flow', () => {
      let productId: string;
      let routeId: string;
      let workOrderId: string;
      let taskId: string;

      it('should setup work order with tasks', async () => {
          // 1. Product
          const prodRes = await request(app.getHttpServer())
              .post('/tenant/products')
              .set('x-tenant-id', tenantCode)
              .send({ code: 'PROD-EXEC', name: 'Exec Product' })
              .expect(201);
          productId = prodRes.body.data.id;

          // 2. Route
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

          // 3. Work Order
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

          // 4. Release WO
          await request(app.getHttpServer())
              .patch(`/tenant/work-orders/${workOrderId}/status`)
              .set('x-tenant-id', tenantCode)
              .send({ status: 'RELEASED' })
              .expect(200);
              
          // Get Task ID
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
          
          expect(res.body.data.quantity).toBe("5"); // Decimal string
          
          // Check Task Status Update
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
