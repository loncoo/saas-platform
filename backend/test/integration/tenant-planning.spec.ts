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

describe('Planning & Scheduling Integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenantAdminService: TenantAdminService;

  const tenantCode = 'integration_plan_test';
  const schemaName = 'tenant_integration_plan_test';
  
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
        name: 'Planning Test Tenant',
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

  describe('Production Planning Flow', () => {
      let productId: string;
      let workOrderId: string;
      let workstationId: string;

      it('should create prerequisites (Product, Workstation)', async () => {
          // 1. Product
          const prodRes = await request(app.getHttpServer())
              .post('/tenant/products')
              .set('x-tenant-id', tenantCode)
              .send({ code: 'PROD-PLAN', name: 'Planned Product' })
              .expect(201);
          productId = prodRes.body.data.id;

          // 2. Workstation
          const wsRes = await request(app.getHttpServer())
              .post('/tenant/workstations')
              .set('x-tenant-id', tenantCode)
              .send({ code: 'WS-001', name: 'Assembly Station', type: 'ASSEMBLY' })
              .expect(201);
          workstationId = wsRes.body.data.id;
      });

      it('should create Work Order', async () => {
          const res = await request(app.getHttpServer())
              .post('/tenant/work-orders')
              .set('x-tenant-id', tenantCode)
              .send({
                  code: 'WO-PLAN-001',
                  productId: productId,
                  quantity: 50,
              })
              .expect(201);
          workOrderId = res.body.data.id;
      });

      it('should create Production Plan', async () => {
          const startDate = new Date();
          const endDate = new Date();
          endDate.setDate(endDate.getDate() + 7);

          const res = await request(app.getHttpServer())
              .post('/tenant/production-plans')
              .set('x-tenant-id', tenantCode)
              .send({
                  code: 'PLAN-W01',
                  name: 'Week 1 Plan',
                  startDate: startDate,
                  endDate: endDate,
                  items: [
                      {
                          workOrderId: workOrderId,
                          scheduledStartDate: startDate,
                          scheduledEndDate: endDate
                      }
                  ]
              })
              .expect(201);
          
          expect(res.body.data.items).toHaveLength(1);
          expect(res.body.data.items[0].workOrderId).toBe(workOrderId);
      });

      it('should get Production Plan details', async () => {
          const res = await request(app.getHttpServer())
              .get('/tenant/production-plans')
              .set('x-tenant-id', tenantCode)
              .expect(200);
          
          expect(res.body.data).toHaveLength(1);
          expect(res.body.data[0].code).toBe('PLAN-W01');
      });
  });
});
