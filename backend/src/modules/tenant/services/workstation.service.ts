import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateWorkstationDto {
  code: string;
  name: string;
  type?: string;
  departmentId?: string;
  status?: string;
}

export class UpdateWorkstationDto {
  name?: string;
  type?: string;
  departmentId?: string;
  status?: string;
}

@Injectable()
export class WorkstationService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateWorkstationDto) {
    return this.prisma.tenantClient.workstation.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.tenantClient.workstation.findMany({
        include: {
            department: true,
        }
    });
  }

  async findOne(id: string) {
    const ws = await this.prisma.tenantClient.workstation.findUnique({
      where: { id },
      include: {
          department: true,
      }
    });
    if (!ws) {
      throw new NotFoundException(`Workstation with ID ${id} not found`);
    }
    return ws;
  }

  async update(id: string, data: UpdateWorkstationDto) {
    return this.prisma.tenantClient.workstation.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.workstation.delete({
      where: { id },
    });
  }
}
