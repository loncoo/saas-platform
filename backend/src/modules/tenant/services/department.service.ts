import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateDepartmentDto {
  name: string;
  parentId?: string;
}

export class UpdateDepartmentDto {
  name?: string;
  parentId?: string;
}

@Injectable()
export class DepartmentService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateDepartmentDto) {
    return this.prisma.tenantClient.department.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.tenantClient.department.findMany({
        include: {
            children: true,
        }
    });
  }

  async findOne(id: string) {
    const dept = await this.prisma.tenantClient.department.findUnique({
      where: { id },
      include: {
          children: true,
          employees: true,
      }
    });
    if (!dept) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }
    return dept;
  }

  async update(id: string, data: UpdateDepartmentDto) {
    try {
        return await this.prisma.tenantClient.department.update({
            where: { id },
            data,
        });
    } catch (error) {
        throw error;
    }
  }

  async remove(id: string) {
    return this.prisma.tenantClient.department.delete({
      where: { id },
    });
  }
}
