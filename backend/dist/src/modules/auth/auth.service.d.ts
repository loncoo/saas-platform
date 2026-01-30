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
            name: string;
            id: string;
            status: string;
            createdAt: Date;
            updatedAt: Date;
            code: string;
            schema_name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tenantId: string;
        email: string;
        password: string;
    }>;
}
