import { DepartmentService, CreateDepartmentDto, UpdateDepartmentDto } from '../services/department.service';
export declare class DepartmentController {
    private readonly departmentService;
    constructor(departmentService: DepartmentService);
    create(createDepartmentDto: CreateDepartmentDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateDepartmentDto: UpdateDepartmentDto): Promise<any>;
    remove(id: string): Promise<any>;
}
