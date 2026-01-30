import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateCustomerDto {
    code: string;
    name: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    address?: string;
}
export declare class UpdateCustomerDto {
    name?: string;
    contactPerson?: string;
    email?: string;
    phone?: string;
    address?: string;
}
export declare class CustomerService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateCustomerDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateCustomerDto): Promise<any>;
    remove(id: string): Promise<any>;
}
