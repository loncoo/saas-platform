import { Injectable, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from '../../prisma/prisma.service';

export class RefreshTokenDto {
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  private getAuthConfig() {
    return {
      authServerUrl: this.configService.get('KEYCLOAK_AUTH_SERVER_URL'),
      realm: this.configService.get('KEYCLOAK_REALM'),
      clientId: this.configService.get('KEYCLOAK_CLIENT_ID'),
      clientSecret: this.configService.get('KEYCLOAK_SECRET'),
    };
  }

  async login(loginDto: LoginDto) {
    const { authServerUrl, realm, clientId, clientSecret } = this.getAuthConfig();

    const url = `${authServerUrl}/realms/${realm}/protocol/openid-connect/token`;

    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);
    params.append('username', loginDto.username);
    params.append('password', loginDto.password);

    try {
      const response = await axios.post(url, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      // Get user profile and add tenant information
      const userProfile = await this.getUserProfile(loginDto.username);
      return {
        ...response.data,
        user: userProfile,
      };
    } catch (error) {
      console.error('Login failed', error.response?.data || error.message);
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  async refreshToken(dto: RefreshTokenDto) {
    const { authServerUrl, realm, clientId, clientSecret } = this.getAuthConfig();

    const url = `${authServerUrl}/realms/${realm}/protocol/openid-connect/token`;

    const params = new URLSearchParams();
    params.append('grant_type', 'refresh_token');
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);
    params.append('refresh_token', dto.refreshToken);

    try {
      const response = await axios.post(url, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      return response.data;
    } catch (error) {
      console.error('Refresh token failed', error.response?.data || error.message);
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(refreshToken: string) {
    const { authServerUrl, realm, clientId, clientSecret } = this.getAuthConfig();

    const url = `${authServerUrl}/realms/${realm}/protocol/openid-connect/logout`;

    const params = new URLSearchParams();
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);
    params.append('refresh_token', refreshToken);

    try {
      await axios.post(url, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      return { message: 'Logout successful' };
    } catch (error) {
      console.error('Logout failed', error.response?.data || error.message);
      throw new HttpException('Logout failed', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async getUserProfile(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });
    return user;
  }

  async validateUser(email: string) {
    const user = await this.getUserProfile(email);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }
}

