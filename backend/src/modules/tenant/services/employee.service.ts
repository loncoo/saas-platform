import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateEmployeeDto {
  code: string;
  name: string;
  email?: string;
  departmentId?: string;
  jobTitle?: string;
}

export class UpdateEmployeeDto {
  name?: string;
  email?: string;
  departmentId?: string;
  jobTitle?: string;
}

@Injectable()
export class EmployeeService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateEmployeeDto) {
    return this.prisma.tenantClient.employee.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.tenantClient.employee.findMany({
        include: {
            department: true,
        }
    });
  }

  async findOne(id: string) {
    const employee = await this.prisma.tenantClient.employee.findUnique({
      where: { id },
      include: {
          department: true,
      }
    });
    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }
    return employee;
  }

  async update(id: string, data: UpdateEmployeeDto) {
    return this.prisma.tenantClient.employee.update({
        where: { id },
        data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.employee.delete({
      where: { id },
    });
  }
}
