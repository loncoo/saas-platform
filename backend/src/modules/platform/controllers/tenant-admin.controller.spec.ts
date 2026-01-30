import { Test, TestingModule } from '@nestjs/testing';
import { TenantAdminController } from './tenant-admin.controller';
import { TenantAdminService } from '../services/tenant-admin.service';

describe('TenantAdminController', () => {
  let controller: TenantAdminController;
  let service: TenantAdminService;

  const mockTenantAdminService = {
    createTenant: jest.fn(),
    findAll: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TenantAdminController],
      providers: [
        {
          provide: TenantAdminService,
          useValue: mockTenantAdminService,
        },
      ],
    }).compile();

    controller = module.get<TenantAdminController>(TenantAdminController);
    service = module.get<TenantAdminService>(TenantAdminService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a tenant', async () => {
    const dto = { name: 'Test Tenant', code: 'test' };
    const expectedResult = { id: '1', ...dto, schema_name: 'tenant_test', status: 'ACTIVE', createdAt: new Date(), updatedAt: new Date() };
    mockTenantAdminService.createTenant.mockResolvedValue(expectedResult);

    expect(await controller.create(dto)).toEqual(expectedResult);
    expect(service.createTenant).toHaveBeenCalledWith(dto);
  });

  it('should find all tenants', async () => {
    const expectedResult = [{ id: '1', name: 'Test', code: 'test', schema_name: 'tenant_test' }];
    mockTenantAdminService.findAll.mockResolvedValue(expectedResult);

    expect(await controller.findAll()).toEqual(expectedResult);
    expect(service.findAll).toHaveBeenCalled();
  });
});
