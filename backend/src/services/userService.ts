import { PrismaClient, User } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  roleId: string;
  tenantId: string;
  username?: string;
}

export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  roleId?: string;
  isActive?: boolean;
}

export interface ChangePasswordInput {
  currentPassword?: string;
  newPassword: string;
}

export class UserService {
  /**
   * Create a new user
   */
  async createUser(input: CreateUserInput): Promise<User> {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(input.password, 10);

    // Create the user
    return prisma.user.create({
      data: {
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        passwordHash: hashedPassword,
        roleId: input.roleId,
        tenantId: input.tenantId,
        username: input.username || input.email.split('@')[0],
      },
    });
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
      include: {
        role: true,
        tenant: true,
      },
    });
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
        tenant: true,
      },
    });
  }

  /**
   * Get all users for a tenant
   */
  async getUsersByTenantId(tenantId: string): Promise<User[]> {
    return prisma.user.findMany({
      where: { tenantId },
      include: {
        role: true,
      },
    });
  }

  /**
   * Update user
   */
  async updateUser(id: string, input: UpdateUserInput): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: {
        ...(input.firstName && { firstName: input.firstName }),
        ...(input.lastName && { lastName: input.lastName }),
        ...(input.roleId && { roleId: input.roleId }),
        ...(typeof input.isActive !== 'undefined' && { isActive: input.isActive }),
      },
    });
  }

  /**
   * Delete user (soft delete)
   */
  async deleteUser(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * Change user password
   */
  async changePassword(userId: string, input: ChangePasswordInput, requireCurrentPassword: boolean = true): Promise<User> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // If requiring current password, verify it
    if (requireCurrentPassword && input.currentPassword) {
      const isValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
      if (!isValid) {
        throw new Error('Current password is incorrect');
      }
    }

    // Hash the new password
    const hashedNewPassword = await bcrypt.hash(input.newPassword, 10);

    return prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: hashedNewPassword,
      },
    });
  }

  /**
   * Reset user password (admin initiated)
   */
  async resetPassword(userId: string, newPassword: string): Promise<User> {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    return prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: hashedPassword,
      },
    });
  }

  /**
   * Verify user password
   */
  async verifyPassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  /**
   * Update last login time
   */
  async updateLastLogin(userId: string): Promise<User> {
    return prisma.user.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
      },
    });
  }
}