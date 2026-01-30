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

@Module({
  controllers: [
      ProductController, DepartmentController, EmployeeController, 
      BomController, ProcessRouteController, CustomerController,
      WorkOrderController, ProductionPlanController, WorkstationController,
      ProductionRecordController, QualityInspectionController
  ],
  providers: [
      ProductService, DepartmentService, EmployeeService, 
      BomService, ProcessRouteService, CustomerService,
      WorkOrderService, ProductionPlanService, WorkstationService,
      ProductionRecordService, QualityInspectionService
  ]
})
export class TenantModule {}
