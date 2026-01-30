import { WorkstationService, CreateWorkstationDto, UpdateWorkstationDto } from '../services/workstation.service';
export declare class WorkstationController {
    private readonly workstationService;
    constructor(workstationService: WorkstationService);
    create(createDto: CreateWorkstationDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateDto: UpdateWorkstationDto): Promise<any>;
    remove(id: string): Promise<any>;
}
