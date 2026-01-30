"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const tenant_admin_controller_1 = require("./tenant-admin.controller");
describe('TenantAdminController', () => {
    let controller;
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [tenant_admin_controller_1.TenantAdminController],
        }).compile();
        controller = module.get(tenant_admin_controller_1.TenantAdminController);
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
//# sourceMappingURL=tenant-admin.controller.spec.js.map