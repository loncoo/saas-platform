import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateProductionPlanItemDto {
    workOrderId: string;
    scheduledStartDate: Date;
    scheduledEndDate: Date;
}
export declare class CreateProductionPlanDto {
    code: string;
    name: string;
    startDate: Date;
    endDate: Date;
    items: CreateProductionPlanItemDto[];
}
export declare class UpdateProductionPlanDto {
    name?: string;
    status?: string;
}
export declare class ProductionPlanService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateProductionPlanDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateProductionPlanDto): Promise<any>;
    publish(id: string): Promise<any>;
}
