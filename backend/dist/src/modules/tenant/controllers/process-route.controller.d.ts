import { ProcessRouteService, CreateProcessRouteDto, UpdateProcessRouteDto } from '../services/process-route.service';
export declare class ProcessRouteController {
    private readonly processRouteService;
    constructor(processRouteService: ProcessRouteService);
    create(createDto: CreateProcessRouteDto): Promise<any>;
    findAll(productId?: string): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateDto: UpdateProcessRouteDto): Promise<any>;
    remove(id: string): Promise<any>;
}
