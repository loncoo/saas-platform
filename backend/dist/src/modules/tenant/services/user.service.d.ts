import { PrismaService } from '../../../prisma/prisma.service';
export declare class CreateUserDto {
    username: string;
    email: string;
    name?: string;
    employeeId?: string;
    passwordHash?: string;
}
export declare class UpdateUserDto {
    name?: string;
    email?: string;
    status?: string;
    passwordHash?: string;
}
export declare class UserService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateUserDto): Promise<any>;
    findAll(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, data: UpdateUserDto): Promise<any>;
    remove(id: string): Promise<any>;
    assignRoles(userId: string, roleIds: string[]): Promise<any>;
}
