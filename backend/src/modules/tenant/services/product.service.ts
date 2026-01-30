import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateProductDto {
  code: string;
  name: string;
  description?: string;
}

export class UpdateProductDto {
  name?: string;
  description?: string;
}

@Injectable()
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateProductDto) {
    return this.prisma.tenantClient.product.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.tenantClient.product.findMany();
  }

  async findOne(id: string) {
    const product = await this.prisma.tenantClient.product.findUnique({
      where: { id },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  async update(id: string, data: UpdateProductDto) {
    try {
        return await this.prisma.tenantClient.product.update({
            where: { id },
            data,
        });
    } catch (error) {
        // Prisma error handling (e.g. record not found)
        throw error;
    }
  }

  async remove(id: string) {
    return this.prisma.tenantClient.product.delete({
      where: { id },
    });
  }
}
