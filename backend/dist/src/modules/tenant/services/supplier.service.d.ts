import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateSupplierDto {
    code: string;
    name: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    address?: string;
    type?: string;
    status?: string;
}
export declare class UpdateSupplierDto {
    name?: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    address?: string;
    type?: string;
    status?: string;
}
export declare class SupplierService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateSupplierDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateSupplierDto): Promise<any>;
    remove(id: string): Promise<any>;
}
