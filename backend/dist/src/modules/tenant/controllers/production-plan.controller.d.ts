import { ProductionPlanService, CreateProductionPlanDto } from '../services/production-plan.service';
export declare class ProductionPlanController {
    private readonly planService;
    constructor(planService: ProductionPlanService);
    create(createDto: CreateProductionPlanDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    publish(id: string): Promise<any>;
}
