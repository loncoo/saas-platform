import { TenantAdminService, CreateTenantDto } from '../services/tenant-admin.service';
export declare class TenantAdminController {
    private readonly tenantAdminService;
    constructor(tenantAdminService: TenantAdminService);
    create(createTenantDto: CreateTenantDto): Promise<{
        name: string;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        schema_name: string;
    }>;
    findAll(): Promise<{
        name: string;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        schema_name: string;
    }[]>;
    updateStatus(id: string, status: string): Promise<{
        name: string;
        id: string;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        code: string;
        schema_name: string;
    }>;
}
