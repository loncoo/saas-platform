import { Module } from '@nestjs/common';
import { ProductController } from './controllers/product.controller';
import { ProductService } from './services/product.service';
import { DepartmentController } from './controllers/department.controller';
import { DepartmentService } from './services/department.service';
import { EmployeeController } from './controllers/employee.controller';
import { EmployeeService } from './services/employee.service';
import { BomController } from './controllers/bom.controller';
import { BomService } from './services/bom.service';
import { ProcessRouteController } from './controllers/process-route.controller';
import { ProcessRouteService } from './services/process-route.service';
import { CustomerController } from './controllers/customer.controller';
import { CustomerService } from './services/customer.service';
import { WorkOrderController } from './controllers/work-order.controller';
import { WorkOrderService } from './services/work-order.service';
import { ProductionPlanController } from './controllers/production-plan.controller';
import { ProductionPlanService } from './services/production-plan.service';
import { WorkstationController } from './controllers/workstation.controller';
import { WorkstationService } from './services/workstation.service';
import { ProductionRecordController } from './controllers/production-record.controller';
import { ProductionRecordService } from './services/production-record.service';
import { QualityInspectionController } from './controllers/quality-inspection.controller';
import { QualityInspectionService } from './services/quality-inspection.service';
import { UserController } from './controllers/user.controller';
import { UserService } from './services/user.service';
import { RoleController } from './controllers/role.controller';
import { RoleService } from './services/role.service';
import { WarehouseController } from './controllers/warehouse.controller';
import { WarehouseService } from './services/warehouse.service';
import { InventoryController } from './controllers/inventory.controller';
import { InventoryService } from './services/inventory.service';
import { SupplierController } from './controllers/supplier.controller';
import { SupplierService } from './services/supplier.service';
import { OutsourcingController } from './controllers/outsourcing.controller';
import { OutsourcingService } from './services/outsourcing.service';
import { PurchaseController } from './controllers/purchase.controller';
import { PurchaseService } from './services/purchase.service';
import { SalesController } from './controllers/sales.controller';
import { SalesService } from './services/sales.service';
import { AnalyticsController } from './controllers/analytics.controller';
import { AnalyticsService } from './services/analytics.service';
import { PermissionController } from './controllers/permission.controller';
import { PermissionService } from './services/permission.service';
import { AuditController } from './controllers/audit.controller';
import { AuditService } from './services/audit.service';

@Module({
  controllers: [
      ProductController, DepartmentController, EmployeeController, 
      BomController, ProcessRouteController, CustomerController,
      WorkOrderController, ProductionPlanController, WorkstationController,
      ProductionRecordController, QualityInspectionController,
      UserController, RoleController, PermissionController,
      WarehouseController, InventoryController,
      SupplierController, OutsourcingController,
      PurchaseController, SalesController,
      AnalyticsController, AuditController
  ],
  providers: [
      ProductService, DepartmentService, EmployeeService, 
      BomService, ProcessRouteService, CustomerService,
      WorkOrderService, ProductionPlanService, WorkstationService,
      ProductionRecordService, QualityInspectionService,
      UserService, RoleService, PermissionService,
      WarehouseService, InventoryService,
      SupplierService, OutsourcingService,
      PurchaseService, SalesService,
      AnalyticsService, AuditService
  ]
})
export class TenantModule {}
