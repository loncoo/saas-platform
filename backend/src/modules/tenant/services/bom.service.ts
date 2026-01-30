import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export class CreateBomItemDto {
  itemId: string; // Component Product ID
  quantity: number;
  unit?: string;
}

export class CreateBomDto {
  productId: string; // Parent Product ID
  version?: string;
  items: CreateBomItemDto[];
}

export class UpdateBomDto {
  version?: string;
  status?: string;
  isDefault?: boolean;
}

@Injectable()
export class BomService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateBomDto) {
    // Basic validation: Check if product exists
    const product = await this.prisma.tenantClient.product.findUnique({
      where: { id: data.productId },
    });
    if (!product) {
      throw new NotFoundException(`Product with ID ${data.productId} not found`);
    }

    // Check for circular reference (simple check: parent cannot be in items)
    if (data.items.some(item => item.itemId === data.productId)) {
        throw new BadRequestException('BOM cannot contain the parent product as a component (circular reference)');
    }

    // Create BOM with items
    return this.prisma.tenantClient.bom.create({
      data: {
        productId: data.productId,
        version: data.version || '1.0',
        items: {
          create: data.items.map(item => ({
            itemId: item.itemId,
            quantity: item.quantity,
            unit: item.unit,
          })),
        },
      },
      include: {
        items: {
            include: {
                item: true, // Include component details
            }
        },
      },
    });
  }

  async findAll(productId?: string) {
    const where = productId ? { productId } : {};
    return this.prisma.tenantClient.bom.findMany({
      where,
      include: {
        product: true,
        items: true,
      },
    });
  }

  async findOne(id: string) {
    const bom = await this.prisma.tenantClient.bom.findUnique({
      where: { id },
      include: {
        product: true,
        items: {
          include: {
            item: true,
          },
        },
      },
    });
    if (!bom) {
      throw new NotFoundException(`BOM with ID ${id} not found`);
    }
    return bom;
  }

  async update(id: string, data: UpdateBomDto) {
    return this.prisma.tenantClient.bom.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.tenantClient.bom.delete({
      where: { id },
    });
  }
  
  // Method to add/remove items would typically be separate or handled via a more complex update
  async addItem(bomId: string, item: CreateBomItemDto) {
      return this.prisma.tenantClient.bomItem.create({
          data: {
              bomId,
              ...item
          }
      });
  }
  
  async removeItem(itemId: string) {
      return this.prisma.tenantClient.bomItem.delete({
          where: { id: itemId }
      });
  }
}
