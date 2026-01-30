import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateProcessRouteNodeDto {
  sequence: number;
  name: string;
  workstationId?: string;
  workstationType?: string;
  standardTime: number; // Seconds
  description?: string;
}

export class CreateProcessRouteDto {
  productId: string;
  code: string;
  name: string;
  version?: string;
  nodes: CreateProcessRouteNodeDto[];
}

export class UpdateProcessRouteDto {
  name?: string;
  version?: string;
  status?: string;
  isDefault?: boolean;
}

@Injectable()
export class ProcessRouteService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateProcessRouteDto) {
    const product = await this.prisma.tenantClient.product.findUnique({
      where: { id: data.productId },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${data.productId} not found`);
    }

    return this.prisma.tenantClient.processRoute.create({
      data: {
        productId: data.productId,
        code: data.code,
        name: data.name,
        version: data.version || '1.0',
        nodes: {
          create: data.nodes.map(node => ({
            ...node,
          })),
        },
      },
      include: {
        nodes: {
            orderBy: {
                sequence: 'asc'
            }
        },
      },
    });
  }

  async findAll(productId?: string) {
    const where = productId ? { productId } : {};
    return this.prisma.tenantClient.processRoute.findMany({
      where,
      include: {
        product: true,
        nodes: {
            orderBy: {
                sequence: 'asc'
            }
        },
      },
    });
  }

  async findOne(id: string) {
    const route = await this.prisma.tenantClient.processRoute.findUnique({
      where: { id },
      include: {
        product: true,
        nodes: {
            orderBy: {
                sequence: 'asc'
            }
        },
      },
    });
    if (!route) {
      throw new NotFoundException(`Process Route with ID ${id} not found`);
    }
    return route;
  }

  async update(id: string, data: UpdateProcessRouteDto) {
    return this.prisma.tenantClient.processRoute.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.processRoute.delete({
      where: { id },
    });
  }
}
