import { OutsourcingService, CreateOutsourcingOrderDto, UpdateOutsourcingOrderDto } from '../services/outsourcing.service';
export declare class OutsourcingController {
    private readonly outsourcingService;
    constructor(outsourcingService: OutsourcingService);
    create(createDto: CreateOutsourcingOrderDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateDto: UpdateOutsourcingOrderDto): Promise<any>;
    remove(id: string): Promise<any>;
}
