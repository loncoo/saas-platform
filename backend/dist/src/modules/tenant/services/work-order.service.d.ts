import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateWorkOrderDto {
    code: string;
    productId: string;
    quantity: number;
    customerId?: string;
    bomId?: string;
    routeId?: string;
    startDate?: Date;
    dueDate?: Date;
}
export declare class UpdateWorkOrderDto {
    quantity?: number;
    startDate?: Date;
    dueDate?: Date;
    status?: string;
}
export declare class WorkOrderService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateWorkOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    updateStatus(id: string, status: string): Promise<any>;
    private releaseWorkOrder;
}
