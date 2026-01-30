import { PrismaClient, Role, Permission, User } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateRoleData {
  name: string;
  description?: string;
  permissions: string[]; // Array of permission strings
  tenantId: string;
}

export interface UpdateRoleData {
  name?: string;
  description?: string;
  permissions?: string[];
}

export interface PermissionCheck {
  resource: string;
  action: string;
  condition?: any;
}

export class RoleService {
  /**
   * Create a new role
   */
  async createRole(data: CreateRoleData): Promise<Role> {
    // Convert permissions array to JSON structure
    const permissionsJson = {
      permissions: data.permissions
    };

    return prisma.role.create({
      data: {
        name: data.name,
        description: data.description,
        permissions: permissionsJson,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get role by ID
   */
  async getRoleById(id: string): Promise<Role | null> {
    return prisma.role.findUnique({
      where: { id },
    });
  }

  /**
   * Get role by name and tenant
   */
  async getRoleByNameAndTenant(name: string, tenantId: string): Promise<Role | null> {
    return prisma.role.findUnique({
      where: {
        name_tenantId: {
          name,
          tenantId,
        },
      },
    });
  }

  /**
   * Get all roles for a tenant
   */
  async getRolesByTenantId(tenantId: string): Promise<Role[]> {
    return prisma.role.findMany({
      where: { tenantId },
    });
  }

  /**
   * Update role
   */
  async updateRole(id: string, data: UpdateRoleData): Promise<Role> {
    if (data.permissions) {
      // Convert permissions array to JSON structure
      data.permissions = {
        permissions: data.permissions
      } as any;
    }

    return prisma.role.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete role
   */
  async deleteRole(id: string): Promise<Role> {
    // Check if role is assigned to any users
    const usersWithRole = await prisma.user.count({
      where: { roleId: id },
    });

    if (usersWithRole > 0) {
      throw new Error('Cannot delete role that is assigned to users');
    }

    return prisma.role.delete({
      where: { id },
    });
  }

  /**
   * Check if a user has a specific permission
   */
  async checkPermission(userId: string, permissionCheck: PermissionCheck): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
      },
    });

    if (!user || !user.role) {
      return false;
    }

    // Parse permissions from the role
    const rolePermissions = user.role.permissions as any;
    if (!rolePermissions || !Array.isArray(rolePermissions.permissions)) {
      return false;
    }

    // Check if the required permission exists
    const requiredPermission = `${permissionCheck.resource}:${permissionCheck.action}`;
    return rolePermissions.permissions.includes(requiredPermission);
  }

  /**
   * Assign role to user
   */
  async assignRoleToUser(userId: string, roleId: string): Promise<User> {
    // Verify that the role belongs to the same tenant as the user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    const role = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!user || !role) {
      throw new Error('User or role not found');
    }

    if (user.tenantId !== role.tenantId) {
      throw new Error('Role does not belong to the same tenant as the user');
    }

    return prisma.user.update({
      where: { id: userId },
      data: {
        roleId: roleId,
      },
    });
  }

  /**
   * Get all permissions for a role
   */
  async getRolePermissions(roleId: string): Promise<string[]> {
    const role = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!role) {
      return [];
    }

    const permissions = role.permissions as any;
    return Array.isArray(permissions?.permissions) ? permissions.permissions : [];
  }
}