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
exports.QualityInspectionController = void 0;
const common_1 = require("@nestjs/common");
const quality_inspection_service_1 = require("../services/quality-inspection.service");
const swagger_1 = require("@nestjs/swagger");
const nest_keycloak_connect_1 = require("nest-keycloak-connect");
let QualityInspectionController = class QualityInspectionController {
    constructor(inspectionService) {
        this.inspectionService = inspectionService;
    }
    create(createDto) {
        return this.inspectionService.create(createDto);
    }
    findAll(workOrderId) {
        return this.inspectionService.findAll(workOrderId);
    }
    update(id, updateDto) {
        return this.inspectionService.update(id, updateDto);
    }
};
exports.QualityInspectionController = QualityInspectionController;
__decorate([
    (0, common_1.Post)(),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'Create Quality Inspection' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [quality_inspection_service_1.CreateQualityInspectionDto]),
    __metadata("design:returntype", void 0)
], QualityInspectionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'List Inspections' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    (0, swagger_1.ApiQuery)({ name: 'workOrderId', required: false }),
    __param(0, (0, common_1.Query)('workOrderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], QualityInspectionController.prototype, "findAll", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, nest_keycloak_connect_1.Roles)({ roles: ['user', 'admin'] }),
    (0, swagger_1.ApiOperation)({ summary: 'Update Inspection Result' }),
    (0, swagger_1.ApiHeader)({ name: 'x-tenant-id', required: true }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, quality_inspection_service_1.UpdateQualityInspectionDto]),
    __metadata("design:returntype", void 0)
], QualityInspectionController.prototype, "update", null);
exports.QualityInspectionController = QualityInspectionController = __decorate([
    (0, swagger_1.ApiTags)('Tenant Quality Control'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('tenant/quality-inspections'),
    __metadata("design:paramtypes", [quality_inspection_service_1.QualityInspectionService])
], QualityInspectionController);
//# sourceMappingURL=quality-inspection.controller.js.map