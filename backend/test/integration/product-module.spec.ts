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

describe('Product Module Integration', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenantAdminService: TenantAdminService;

  const tenantCode = 'integration_product_test';
  const schemaName = 'tenant_integration_product_test';
  let tenantId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TestAppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Apply global pipes and interceptors to match main.ts
    app.useGlobalPipes(new ValidationPipe({ transform: true }));
    app.useGlobalInterceptors(new TransformInterceptor());
    
    prisma = moduleFixture.get<PrismaService>(PrismaService);
    tenantAdminService = moduleFixture.get<TenantAdminService>(TenantAdminService);
    
    await app.init();

    // Setup Tenant
    // Clean up first
    try {
        await prisma.tenant.delete({ where: { code: tenantCode } });
    } catch (e) {}
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);

    const tenant = await tenantAdminService.createTenant({
        name: 'Product Test Tenant',
        code: tenantCode,
    });
    tenantId = tenant.id;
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

  describe('Product CRUD', () => {
    let productId: string;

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
