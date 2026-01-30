import { ConfigService } from '@nestjs/config';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from '../../prisma/prisma.service';
export declare class AuthService {
    private readonly configService;
    private readonly prisma;
    constructor(configService: ConfigService, prisma: PrismaService);
    login(loginDto: LoginDto): Promise<any>;
    getUserProfile(email: string): Promise<{
        tenant: {
            id: string;
            code: string;
            schema_name: string;
            name: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
        };
    } & {
        id: string;
        name: string | null;
        status: string;
        createdAt: Date;
        updatedAt: Date;
        username: string;
        email: string;
        employeeId: string | null;
        passwordHash: string | null;
        tenantId: string | null;
    }>;
}
