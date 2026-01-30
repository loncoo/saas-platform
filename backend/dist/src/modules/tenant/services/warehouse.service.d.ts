import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateWarehouseDto {
    code: string;
    name: string;
    location?: string;
    manager?: string;
    status?: string;
}
export declare class UpdateWarehouseDto {
    name?: string;
    location?: string;
    manager?: string;
    status?: string;
}
export declare class WarehouseService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateWarehouseDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateWarehouseDto): Promise<any>;
    remove(id: string): Promise<any>;
}
