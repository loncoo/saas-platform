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

describe('Tenant Process Route Integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenantAdminService: TenantAdminService;

  const tenantCode = 'integration_route_test';
  const schemaName = 'tenant_integration_route_test';
  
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
        name: 'Route Test Tenant',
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

  describe('Process Route Management', () => {
      let productId: string;
      let routeId: string;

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
          // Verify sorting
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
