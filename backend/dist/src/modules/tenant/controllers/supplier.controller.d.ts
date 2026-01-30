import { SupplierService, CreateSupplierDto, UpdateSupplierDto } from '../services/supplier.service';
export declare class SupplierController {
    private readonly supplierService;
    constructor(supplierService: SupplierService);
    create(createSupplierDto: CreateSupplierDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateSupplierDto: UpdateSupplierDto): Promise<any>;
    remove(id: string): Promise<any>;
}
