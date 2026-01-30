import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<any>;
    getProfile(user: any): Promise<{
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
