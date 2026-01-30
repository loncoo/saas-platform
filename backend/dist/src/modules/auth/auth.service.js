"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const axios_1 = require("axios");
const prisma_service_1 = require("../../prisma/prisma.service");
let AuthService = class AuthService {
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
    }
    async login(loginDto) {
        var _a;
        const authServerUrl = this.configService.get('KEYCLOAK_AUTH_SERVER_URL');
        const realm = this.configService.get('KEYCLOAK_REALM');
        const clientId = this.configService.get('KEYCLOAK_CLIENT_ID');
        const clientSecret = this.configService.get('KEYCLOAK_SECRET');
        const url = `${authServerUrl}/realms/${realm}/protocol/openid-connect/token`;
        const params = new URLSearchParams();
        params.append('grant_type', 'password');
        params.append('client_id', clientId);
        params.append('client_secret', clientSecret);
        params.append('username', loginDto.username);
        params.append('password', loginDto.password);
        try {
            const response = await axios_1.default.post(url, params, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            return response.data;
        }
        catch (error) {
            console.error('Login failed', ((_a = error.response) === null || _a === void 0 ? void 0 : _a.data) || error.message);
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
    }
    async getUserProfile(email) {
        const user = await this.prisma.user.findUnique({
            where: { email },
            include: { tenant: true },
        });
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], AuthService);
//# sourceMappingURL=auth.service.js.map