import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateRoleDto {
  name: string;
  description?: string;
}

export class UpdateRoleDto {
  name?: string;
  description?: string;
}

@Injectable()
export class RoleService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateRoleDto) {
    try {
      return await this.prisma.tenantClient.role.create({
        data,
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('Role name already exists');
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.tenantClient.role.findMany({
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const role = await this.prisma.tenantClient.role.findUnique({
      where: { id },
      include: {
        permissions: {
          include: {
            permission: true,
          },
        },
      },
    });
    if (!role) {
      throw new NotFoundException(`Role with ID ${id} not found`);
    }
    return role;
  }

  async update(id: string, data: UpdateRoleDto) {
    return this.prisma.tenantClient.role.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.role.delete({
      where: { id },
    });
  }

  async assignPermissions(roleId: string, permissionIds: string[]) {
    // First, check if role exists
    await this.findOne(roleId);

    // Delete existing permissions
    await this.prisma.tenantClient.rolePermission.deleteMany({
      where: { roleId },
    });

    // Create new permissions
    const rolePermissions = permissionIds.map((permissionId) => ({
      roleId,
      permissionId,
    }));

    return this.prisma.tenantClient.rolePermission.createMany({
      data: rolePermissions,
    });
  }
}
