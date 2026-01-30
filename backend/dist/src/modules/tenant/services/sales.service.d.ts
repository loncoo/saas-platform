import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateSalesOrderDto {
    code?: string;
    customerId: string;
    deliveryDate?: string;
    notes?: string;
    items: {
        productId: string;
        quantity: number;
        unitPrice: number;
        notes?: string;
    }[];
}
export declare class UpdateSalesOrderDto {
    status?: string;
    notes?: string;
    deliveryDate?: string;
}
export declare class SalesService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateSalesOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    updateStatus(id: string, status: string): Promise<any>;
    private shipOrder;
    remove(id: string): Promise<any>;
}
