"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const tenant_admin_controller_1 = require("./tenant-admin.controller");
const tenant_admin_service_1 = require("../services/tenant-admin.service");
describe('TenantAdminController', () => {
    let controller;
    let service;
    const mockTenantAdminService = {
        createTenant: jest.fn(),
        findAll: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [tenant_admin_controller_1.TenantAdminController],
            providers: [
                {
                    provide: tenant_admin_service_1.TenantAdminService,
                    useValue: mockTenantAdminService,
                },
            ],
        }).compile();
        controller = module.get(tenant_admin_controller_1.TenantAdminController);
        service = module.get(tenant_admin_service_1.TenantAdminService);
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
    it('should create a tenant', async () => {
        const dto = { name: 'Test Tenant', code: 'test' };
        const expectedResult = Object.assign(Object.assign({ id: '1' }, dto), { schema_name: 'tenant_test', status: 'ACTIVE', createdAt: new Date(), updatedAt: new Date() });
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
//# sourceMappingURL=tenant-admin.controller.spec.js.map