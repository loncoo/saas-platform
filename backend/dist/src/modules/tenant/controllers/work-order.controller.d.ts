import { WorkOrderService, CreateWorkOrderDto } from '../services/work-order.service';
export declare class WorkOrderController {
    private readonly workOrderService;
    constructor(workOrderService: WorkOrderService);
    create(createDto: CreateWorkOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    updateStatus(id: string, status: string): Promise<any>;
}
