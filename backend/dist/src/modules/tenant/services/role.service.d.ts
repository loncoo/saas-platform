import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateRoleDto {
    name: string;
    description?: string;
}
export declare class UpdateRoleDto {
    name?: string;
    description?: string;
}
export declare class RoleService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateRoleDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateRoleDto): Promise<any>;
    remove(id: string): Promise<any>;
    assignPermissions(roleId: string, permissionIds: string[]): Promise<any>;
}
