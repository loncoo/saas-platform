import { PrismaService } from '../../../prisma/prisma.service';
import { Tenant } from '@prisma/client';
export declare class CreateTenantDto {
    name: string;
    code: string;
    adminEmail?: string;
}
export declare class TenantAdminService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    createTenant(dto: CreateTenantDto): Promise<Tenant>;
    updateStatus(id: string, status: string): Promise<Tenant>;
    findAll(): Promise<{
        id: string;
        code: string;
        schema_name: string;
        name: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
}
