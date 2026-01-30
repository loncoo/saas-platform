"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const tenant_admin_service_1 = require("./tenant-admin.service");
describe('TenantAdminService', () => {
    let service;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [tenant_admin_service_1.TenantAdminService],
        }).compile();
        service = module.get(tenant_admin_service_1.TenantAdminService);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
//# sourceMappingURL=tenant-admin.service.spec.js.map