import { RoleService, CreateRoleDto, UpdateRoleDto } from '../services/role.service';
declare class AssignPermissionsDto {
    permissionIds: string[];
}
export declare class RoleController {
    private readonly roleService;
    constructor(roleService: RoleService);
    create(createRoleDto: CreateRoleDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateRoleDto: UpdateRoleDto): Promise<any>;
    remove(id: string): Promise<any>;
    assignPermissions(id: string, assignPermissionsDto: AssignPermissionsDto): Promise<any>;
}
export {};
