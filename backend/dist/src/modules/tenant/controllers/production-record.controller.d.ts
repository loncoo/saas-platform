import { ProductionRecordService, CreateProductionRecordDto } from '../services/production-record.service';
export declare class ProductionRecordController {
    private readonly recordService;
    constructor(recordService: ProductionRecordService);
    create(createDto: CreateProductionRecordDto): Promise<any>;
    findAll(workOrderId?: string): Promise<any>;
}
