import { SalesService, CreateSalesOrderDto, UpdateSalesOrderDto } from '../services/sales.service';
export declare class SalesController {
    private readonly salesService;
    constructor(salesService: SalesService);
    create(createDto: CreateSalesOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    updateStatus(id: string, status: string): Promise<any>;
    update(id: string, updateDto: UpdateSalesOrderDto): Promise<any> | {
        message: string;
    };
    remove(id: string): Promise<any>;
}
