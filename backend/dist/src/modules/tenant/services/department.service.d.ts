import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateDepartmentDto {
    name: string;
    parentId?: string;
}
export declare class UpdateDepartmentDto {
    name?: string;
    parentId?: string;
}
export declare class DepartmentService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateDepartmentDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateDepartmentDto): Promise<any>;
    remove(id: string): Promise<any>;
}
