import { InventoryService, CreateStockTransactionDto } from '../services/inventory.service';
export declare class InventoryController {
    private readonly inventoryService;
    constructor(inventoryService: InventoryService);
    getStocks(warehouseId?: string, productId?: string): Promise<any>;
    getTransactions(warehouseId?: string, productId?: string): Promise<any>;
    createTransaction(dto: CreateStockTransactionDto): Promise<any>;
}
