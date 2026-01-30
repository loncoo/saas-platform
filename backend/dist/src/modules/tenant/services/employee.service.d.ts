import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateEmployeeDto {
    code: string;
    name: string;
    email?: string;
    departmentId?: string;
    jobTitle?: string;
}
export declare class UpdateEmployeeDto {
    name?: string;
    email?: string;
    departmentId?: string;
    jobTitle?: string;
}
export declare class EmployeeService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateEmployeeDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateEmployeeDto): Promise<any>;
    remove(id: string): Promise<any>;
}
