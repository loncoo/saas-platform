import { UserService, CreateUserDto, UpdateUserDto } from '../services/user.service';
declare class AssignRolesDto {
    roleIds: string[];
}
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    create(createUserDto: CreateUserDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<any>;
    remove(id: string): Promise<any>;
    assignRoles(id: string, assignRolesDto: AssignRolesDto): Promise<any>;
}
export {};
