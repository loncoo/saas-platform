import { PrismaService } from '../../../prisma/prisma.service';
export declare class PermissionService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<any>;
}
