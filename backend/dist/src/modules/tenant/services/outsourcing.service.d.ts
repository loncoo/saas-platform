import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateOutsourcingOrderDto {
    code: string;
    supplierId: string;
    productId: string;
    quantity: number;
    workOrderId?: string;
    taskId?: string;
    expectedDeliveryDate?: string;
    notes?: string;
}
export declare class UpdateOutsourcingOrderDto {
    status?: string;
    quantity?: number;
    unitPrice?: number;
    totalCost?: number;
    actualDeliveryDate?: string;
    notes?: string;
}
export declare class OutsourcingService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateOutsourcingOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateOutsourcingOrderDto): Promise<any>;
    remove(id: string): Promise<any>;
}
