"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantModule = void 0;
const common_1 = require("@nestjs/common");
const product_controller_1 = require("./controllers/product.controller");
const product_service_1 = require("./services/product.service");
const department_controller_1 = require("./controllers/department.controller");
const department_service_1 = require("./services/department.service");
const employee_controller_1 = require("./controllers/employee.controller");
const employee_service_1 = require("./services/employee.service");
const bom_controller_1 = require("./controllers/bom.controller");
const bom_service_1 = require("./services/bom.service");
const process_route_controller_1 = require("./controllers/process-route.controller");
const process_route_service_1 = require("./services/process-route.service");
const customer_controller_1 = require("./controllers/customer.controller");
const customer_service_1 = require("./services/customer.service");
const work_order_controller_1 = require("./controllers/work-order.controller");
const work_order_service_1 = require("./services/work-order.service");
const production_plan_controller_1 = require("./controllers/production-plan.controller");
const production_plan_service_1 = require("./services/production-plan.service");
const workstation_controller_1 = require("./controllers/workstation.controller");
const workstation_service_1 = require("./services/workstation.service");
const production_record_controller_1 = require("./controllers/production-record.controller");
const production_record_service_1 = require("./services/production-record.service");
const quality_inspection_controller_1 = require("./controllers/quality-inspection.controller");
const quality_inspection_service_1 = require("./services/quality-inspection.service");
const user_controller_1 = require("./controllers/user.controller");
const user_service_1 = require("./services/user.service");
const role_controller_1 = require("./controllers/role.controller");
const role_service_1 = require("./services/role.service");
const warehouse_controller_1 = require("./controllers/warehouse.controller");
const warehouse_service_1 = require("./services/warehouse.service");
const inventory_controller_1 = require("./controllers/inventory.controller");
const inventory_service_1 = require("./services/inventory.service");
const supplier_controller_1 = require("./controllers/supplier.controller");
const supplier_service_1 = require("./services/supplier.service");
const outsourcing_controller_1 = require("./controllers/outsourcing.controller");
const outsourcing_service_1 = require("./services/outsourcing.service");
const purchase_controller_1 = require("./controllers/purchase.controller");
const purchase_service_1 = require("./services/purchase.service");
const sales_controller_1 = require("./controllers/sales.controller");
const sales_service_1 = require("./services/sales.service");
const analytics_controller_1 = require("./controllers/analytics.controller");
const analytics_service_1 = require("./services/analytics.service");
const permission_controller_1 = require("./controllers/permission.controller");
const permission_service_1 = require("./services/permission.service");
const audit_controller_1 = require("./controllers/audit.controller");
const audit_service_1 = require("./services/audit.service");
let TenantModule = class TenantModule {
};
exports.TenantModule = TenantModule;
exports.TenantModule = TenantModule = __decorate([
    (0, common_1.Module)({
        controllers: [
            product_controller_1.ProductController, department_controller_1.DepartmentController, employee_controller_1.EmployeeController,
            bom_controller_1.BomController, process_route_controller_1.ProcessRouteController, customer_controller_1.CustomerController,
            work_order_controller_1.WorkOrderController, production_plan_controller_1.ProductionPlanController, workstation_controller_1.WorkstationController,
            production_record_controller_1.ProductionRecordController, quality_inspection_controller_1.QualityInspectionController,
            user_controller_1.UserController, role_controller_1.RoleController, permission_controller_1.PermissionController,
            warehouse_controller_1.WarehouseController, inventory_controller_1.InventoryController,
            supplier_controller_1.SupplierController, outsourcing_controller_1.OutsourcingController,
            purchase_controller_1.PurchaseController, sales_controller_1.SalesController,
            analytics_controller_1.AnalyticsController, audit_controller_1.AuditController
        ],
        providers: [
            product_service_1.ProductService, department_service_1.DepartmentService, employee_service_1.EmployeeService,
            bom_service_1.BomService, process_route_service_1.ProcessRouteService, customer_service_1.CustomerService,
            work_order_service_1.WorkOrderService, production_plan_service_1.ProductionPlanService, workstation_service_1.WorkstationService,
            production_record_service_1.ProductionRecordService, quality_inspection_service_1.QualityInspectionService,
            user_service_1.UserService, role_service_1.RoleService, permission_service_1.PermissionService,
            warehouse_service_1.WarehouseService, inventory_service_1.InventoryService,
            supplier_service_1.SupplierService, outsourcing_service_1.OutsourcingService,
            purchase_service_1.PurchaseService, sales_service_1.SalesService,
            analytics_service_1.AnalyticsService, audit_service_1.AuditService
        ]
    })
], TenantModule);
//# sourceMappingURL=tenant.module.js.map