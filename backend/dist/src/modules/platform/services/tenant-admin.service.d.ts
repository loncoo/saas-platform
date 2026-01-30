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
        name: string;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        schema_name: string;
    }[]>;
}
