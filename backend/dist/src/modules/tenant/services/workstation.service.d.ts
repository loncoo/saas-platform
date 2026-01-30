import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateWorkstationDto {
    code: string;
    name: string;
    type?: string;
    departmentId?: string;
    status?: string;
}
export declare class UpdateWorkstationDto {
    name?: string;
    type?: string;
    departmentId?: string;
    status?: string;
}
export declare class WorkstationService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateWorkstationDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateWorkstationDto): Promise<any>;
    remove(id: string): Promise<any>;
}
