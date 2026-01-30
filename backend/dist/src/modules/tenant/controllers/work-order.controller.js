"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkOrderController = void 0;
const common_1 = require("@nestjs/common");
const work_order_service_1 = require("../services/work-order.service");
const swagger_1 = require("@nestjs/swagger");
const nest_keycloak_connect_1 = require("nest-keycloak-connect");
let WorkOrderController = class WorkOrderController {
    constructor(workOrderService) {
        this.workOrderService = workOrderService;
    }
    create(createDto) {
        return this.workOrderService.create(createDto);
    }
    findAll() {
        return this.workOrderService.findAll();
    }
    findOne(id) {
        return this.workOrderService.findOne(id);
    }
    updateStatus(id, status) {
        return this.workOrderService.updateStatus(id, status);
    }
};
exports.WorkOrderController = WorkOrderController;
__decorate([
    (0, common_1.Post)(),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'Create Work Order' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [work_order_service_1.CreateWorkOrderDto]),
    __metadata("design:returntype", void 0)
], WorkOrderController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'List Work Orders' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], WorkOrderController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'Get Work Order by ID' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], WorkOrderController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'Update Work Order Status (e.g. RELEASED)' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    (0, swagger_1.ApiBody)({ schema: { type: 'object', properties: { status: { type: 'string' } } } }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WorkOrderController.prototype, "updateStatus", null);
exports.WorkOrderController = WorkOrderController = __decorate([
    (0, swagger_1.ApiTags)('Tenant Work Order'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('tenant/work-orders'),
    __metadata("design:paramtypes", [work_order_service_1.WorkOrderService])
], WorkOrderController);
//# sourceMappingURL=work-order.controller.js.map