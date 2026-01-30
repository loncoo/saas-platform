import { PurchaseService, CreatePurchaseOrderDto, UpdatePurchaseOrderDto } from '../services/purchase.service';
export declare class PurchaseController {
    private readonly purchaseService;
    constructor(purchaseService: PurchaseService);
    create(createDto: CreatePurchaseOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    updateStatus(id: string, status: string): Promise<any>;
    update(id: string, updateDto: UpdatePurchaseOrderDto): Promise<any> | {
        message: string;
    };
    remove(id: string): Promise<any>;
}
