import { TenantAdminService, CreateTenantDto } from '../services/tenant-admin.service';
export declare class TenantAdminController {
    private readonly tenantAdminService;
    constructor(tenantAdminService: TenantAdminService);
    create(createTenantDto: CreateTenantDto): Promise<{
        id: string;
        code: string;
        schema_name: string;
        name: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        code: string;
        schema_name: string;
        name: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    updateStatus(id: string, status: string): Promise<{
        id: string;
        code: string;
        schema_name: string;
        name: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
