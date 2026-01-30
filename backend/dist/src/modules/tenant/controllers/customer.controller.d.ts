import { CustomerService, CreateCustomerDto, UpdateCustomerDto } from '../services/customer.service';
export declare class CustomerController {
    private readonly customerService;
    constructor(customerService: CustomerService);
    create(createDto: CreateCustomerDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateDto: UpdateCustomerDto): Promise<any>;
    remove(id: string): Promise<any>;
}
