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

@Module({
  controllers: [ProductController, DepartmentController, EmployeeController, BomController, ProcessRouteController],
  providers: [ProductService, DepartmentService, EmployeeService, BomService, ProcessRouteService]
})
export class TenantModule {}
