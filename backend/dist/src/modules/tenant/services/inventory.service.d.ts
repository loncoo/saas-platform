import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateStockTransactionDto {
    type: string;
    warehouseId: string;
    productId: string;
    quantity: number;
    referenceNo?: string;
    operator?: string;
    notes?: string;
}
export declare class InventoryService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(warehouseId?: string, productId?: string): Promise<any>;
    getTransactions(warehouseId?: string, productId?: string): Promise<any>;
    createTransaction(data: CreateStockTransactionDto): Promise<any>;
}
