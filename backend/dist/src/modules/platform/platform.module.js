"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlatformModule = void 0;
const common_1 = require("@nestjs/common");
const tenant_admin_controller_1 = require("./controllers/tenant-admin.controller");
const tenant_admin_service_1 = require("./services/tenant-admin.service");
const subscription_controller_1 = require("./controllers/subscription.controller");
const subscription_service_1 = require("./services/subscription.service");
let PlatformModule = class PlatformModule {
};
exports.PlatformModule = PlatformModule;
exports.PlatformModule = PlatformModule = __decorate([
    (0, common_1.Module)({
        controllers: [tenant_admin_controller_1.TenantAdminController, subscription_controller_1.SubscriptionController],
        providers: [tenant_admin_service_1.TenantAdminService, subscription_service_1.SubscriptionService]
    })
], PlatformModule);
//# sourceMappingURL=platform.module.js.map