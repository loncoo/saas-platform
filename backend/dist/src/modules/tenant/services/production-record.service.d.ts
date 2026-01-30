import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateProductionRecordDto {
    workOrderId: string;
    taskId: string;
    employeeId?: string;
    workstationId?: string;
    quantity: number;
    scrapQuantity?: number;
    duration?: number;
}
export declare class ProductionRecordService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateProductionRecordDto): Promise<any>;
    findAll(workOrderId?: string): Promise<any>;
}
