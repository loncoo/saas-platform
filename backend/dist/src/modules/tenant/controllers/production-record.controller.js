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
exports.ProductionRecordController = void 0;
const common_1 = require("@nestjs/common");
const production_record_service_1 = require("../services/production-record.service");
const swagger_1 = require("@nestjs/swagger");
const nest_keycloak_connect_1 = require("nest-keycloak-connect");
let ProductionRecordController = class ProductionRecordController {
    constructor(recordService) {
        this.recordService = recordService;
    }
    create(createDto) {
        return this.recordService.create(createDto);
    }
    findAll(workOrderId) {
        return this.recordService.findAll(workOrderId);
    }
};
exports.ProductionRecordController = ProductionRecordController;
__decorate([
    (0, common_1.Post)(),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'Report Production (Feedback)' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [production_record_service_1.CreateProductionRecordDto]),
    __metadata("design:returntype", void 0)
], ProductionRecordController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'List Production Records' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'workOrderId', required: false }),
    __param(0, (0, common_1.Query)('workOrderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ProductionRecordController.prototype, "findAll", null);
exports.ProductionRecordController = ProductionRecordController = __decorate([
    (0, swagger_1.ApiTags)('Tenant Production Record (Execution)'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('tenant/production-records'),
    __metadata("design:paramtypes", [production_record_service_1.ProductionRecordService])
], ProductionRecordController);
//# sourceMappingURL=production-record.controller.js.map