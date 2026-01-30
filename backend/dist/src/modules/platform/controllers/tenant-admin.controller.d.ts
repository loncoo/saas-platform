import { TenantAdminService, CreateTenantDto } from '../services/tenant-admin.service';
export declare class TenantAdminController {
    private readonly tenantAdminService;
    constructor(tenantAdminService: TenantAdminService);
    create(createTenantDto: CreateTenantDto): Promise<{
        id: string;
        name: string;
        code: string;
        status: string;
        schema_name: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        name: string;
        code: string;
        status: string;
        schema_name: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
}
