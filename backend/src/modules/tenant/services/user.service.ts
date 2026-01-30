import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateUserDto {
  username: string;
  email: string;
  name?: string;
  employeeId?: string;
  passwordHash?: string;
}

export class UpdateUserDto {
  name?: string;
  email?: string;
  status?: string;
  passwordHash?: string;
}

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateUserDto) {
    try {
      return await this.prisma.tenantClient.user.create({
        data,
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('Username or Email already exists');
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.tenantClient.user.findMany({
      include: {
        employee: true,
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.tenantClient.user.findUnique({
      where: { id },
      include: {
        employee: true,
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async update(id: string, data: UpdateUserDto) {
    return this.prisma.tenantClient.user.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.user.delete({
      where: { id },
    });
  }

  async assignRoles(userId: string, roleIds: string[]) {
    // Transaction to replace roles or add? Let's assume replace for simplicity or add.
    // Usually "assign" means set this list.
    
    // First, check if user exists
    await this.findOne(userId);

    // Delete existing roles
    await this.prisma.tenantClient.userRole.deleteMany({
      where: { userId },
    });

    // Create new roles
    const userRoles = roleIds.map((roleId) => ({
      userId,
      roleId,
    }));

    return this.prisma.tenantClient.userRole.createMany({
      data: userRoles,
    });
  }
}
