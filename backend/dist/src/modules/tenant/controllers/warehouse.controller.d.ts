import { WarehouseService, CreateWarehouseDto, UpdateWarehouseDto } from '../services/warehouse.service';
export declare class WarehouseController {
    private readonly warehouseService;
    constructor(warehouseService: WarehouseService);
    create(createWarehouseDto: CreateWarehouseDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateWarehouseDto: UpdateWarehouseDto): Promise<any>;
    remove(id: string): Promise<any>;
}
