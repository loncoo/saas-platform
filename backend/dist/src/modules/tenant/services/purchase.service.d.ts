import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreatePurchaseOrderDto {
    code?: string;
    supplierId: string;
    expectedDeliveryDate?: string;
    notes?: string;
    items: {
        productId: string;
        quantity: number;
        unitPrice: number;
        notes?: string;
    }[];
}
export declare class UpdatePurchaseOrderDto {
    status?: string;
    notes?: string;
    expectedDeliveryDate?: string;
}
export declare class PurchaseService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreatePurchaseOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    updateStatus(id: string, status: string): Promise<any>;
    private receiveOrder;
    remove(id: string): Promise<any>;
}
