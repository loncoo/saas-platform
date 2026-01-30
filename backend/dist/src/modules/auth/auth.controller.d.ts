import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<any>;
    getProfile(user: any): Promise<{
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
