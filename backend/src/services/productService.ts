import { PrismaClient, Product, ProductCategory, BOM, BOMItem, ProductStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreateProductData {
  name: string;
  code: string;
  description?: string;
  categoryId?: string;
  unit?: string;
  tenantId: string;
}

export interface UpdateProductData {
  name?: string;
  description?: string;
  categoryId?: string;
  unit?: string;
  status?: ProductStatus;
}

export interface CreateCategoryData {
  name: string;
  description?: string;
  parentId?: string;
  tenantId: string;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string;
}

export interface CreateBOMData {
  productId: string;
  name: string;
  version?: string;
  tenantId: string;
}

export interface UpdateBOMData {
  name?: string;
  version?: string;
}

export interface CreateBOMItemData {
  bomId: string;
  productId: string;
  quantity: number;
  unit?: string;
  sequence: number;
}

export interface UpdateBOMItemData {
  quantity?: number;
  unit?: string;
  sequence?: number;
}

export class ProductService {
  /**
   * Create a new product
   */
  async createProduct(data: CreateProductData): Promise<Product> {
    // Check if product code is unique
    const existingProduct = await prisma.product.findUnique({
      where: { code: data.code },
    });

    if (existingProduct) {
      throw new Error('Product code already exists');
    }

    // Verify category exists and belongs to tenant (if provided)
    if (data.categoryId) {
      const category = await prisma.productCategory.findFirst({
        where: {
          id: data.categoryId,
          tenantId: data.tenantId,
        },
      });

      if (!category) {
        throw new Error('Category not found or does not belong to tenant');
      }
    }

    return prisma.product.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        categoryId: data.categoryId,
        unit: data.unit || 'EA',
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get product by ID
   */
  async getProductById(id: string): Promise<Product | null> {
    return prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        bom: {
          include: {
            items: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  /**
   * Get product by code
   */
  async getProductByCode(code: string): Promise<Product | null> {
    return prisma.product.findUnique({
      where: { code },
      include: {
        category: true,
      },
    });
  }

  /**
   * Get products by tenant
   */
  async getProductsByTenant(tenantId: string, status?: ProductStatus): Promise<Product[]> {
    return prisma.product.findMany({
      where: {
        tenantId,
        ...(status && { status }),
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  /**
   * Update product
   */
  async updateProduct(id: string, data: UpdateProductData): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete product (soft delete by changing status)
   */
  async deleteProduct(id: string): Promise<Product> {
    return prisma.product.update({
      where: { id },
      data: {
        status: ProductStatus.DISCONTINUED,
      },
    });
  }

  /**
   * Create a new product category
   */
  async createCategory(data: CreateCategoryData): Promise<ProductCategory> {
    // Verify parent category exists and belongs to tenant (if provided)
    if (data.parentId) {
      const parentCategory = await prisma.productCategory.findFirst({
        where: {
          id: data.parentId,
          tenantId: data.tenantId,
        },
      });

      if (!parentCategory) {
        throw new Error('Parent category not found or does not belong to tenant');
      }
    }

    return prisma.productCategory.create({
      data: {
        name: data.name,
        description: data.description,
        parentId: data.parentId,
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get category by ID
   */
  async getCategoryById(id: string): Promise<ProductCategory | null> {
    return prisma.productCategory.findUnique({
      where: { id },
      include: {
        parent: true,
        children: true,
      },
    });
  }

  /**
   * Get categories by tenant
   */
  async getCategoriesByTenant(tenantId: string): Promise<ProductCategory[]> {
    return prisma.productCategory.findMany({
      where: { tenantId },
      include: {
        parent: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  /**
   * Update category
   */
  async updateCategory(id: string, data: UpdateCategoryData): Promise<ProductCategory> {
    return prisma.productCategory.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete category (only if it has no products or subcategories)
   */
  async deleteCategory(id: string): Promise<ProductCategory> {
    // Check if category has any products
    const productsCount = await prisma.product.count({
      where: { categoryId: id },
    });

    if (productsCount > 0) {
      throw new Error('Cannot delete category with products');
    }

    // Check if category has any subcategories
    const subcategoriesCount = await prisma.productCategory.count({
      where: { parentId: id },
    });

    if (subcategoriesCount > 0) {
      throw new Error('Cannot delete category with subcategories');
    }

    return prisma.productCategory.delete({
      where: { id },
    });
  }

  /**
   * Create a new BOM
   */
  async createBOM(data: CreateBOMData): Promise<BOM> {
    // Verify product exists and belongs to tenant
    const product = await prisma.product.findFirst({
      where: {
        id: data.productId,
        tenantId: data.tenantId,
      },
    });

    if (!product) {
      throw new Error('Product not found or does not belong to tenant');
    }

    return prisma.bom.create({
      data: {
        productId: data.productId,
        name: data.name,
        version: data.version || '1.0',
        tenantId: data.tenantId,
      },
    });
  }

  /**
   * Get BOM by ID
   */
  async getBOMById(id: string): Promise<BOM | null> {
    return prisma.bom.findUnique({
      where: { id },
      include: {
        product: true,
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });
  }

  /**
   * Get BOM by product ID
   */
  async getBOMByProductId(productId: string): Promise<BOM | null> {
    return prisma.bom.findFirst({
      where: { productId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
          orderBy: {
            sequence: 'asc',
          },
        },
      },
    });
  }

  /**
   * Update BOM
   */
  async updateBOM(id: string, data: UpdateBOMData): Promise<BOM> {
    return prisma.bom.update({
      where: { id },
      data,
    });
  }

  /**
   * Create a new BOM item
   */
  async createBOMItem(data: CreateBOMItemData): Promise<BOMItem> {
    // Verify BOM exists and belongs to tenant
    const bom = await prisma.bom.findFirst({
      where: {
        id: data.bomId,
        tenantId: await this.getBomTenantId(data.bomId),
      },
    });

    if (!bom) {
      throw new Error('BOM not found or does not belong to tenant');
    }

    // Verify product exists and belongs to tenant
    const product = await prisma.product.findFirst({
      where: {
        id: data.productId,
        tenantId: await this.getBomTenantId(data.bomId),
      },
    });

    if (!product) {
      throw new Error('Product not found or does not belong to tenant');
    }

    return prisma.bomItem.create({
      data: {
        bomId: data.bomId,
        productId: data.productId,
        quantity: data.quantity,
        unit: data.unit || 'EA',
        sequence: data.sequence,
      },
    });
  }

  /**
   * Get BOM item by ID
   */
  async getBOMItemById(id: string): Promise<BOMItem | null> {
    return prisma.bomItem.findUnique({
      where: { id },
      include: {
        bom: true,
        product: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });
  }

  /**
   * Update BOM item
   */
  async updateBOMItem(id: string, data: UpdateBOMItemData): Promise<BOMItem> {
    return prisma.bomItem.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete BOM item
   */
  async deleteBOMItem(id: string): Promise<BOMItem> {
    return prisma.bomItem.delete({
      where: { id },
    });
  }

  /**
   * Helper method to get tenant ID for a BOM
   */
  private async getBomTenantId(bomId: string): Promise<string> {
    const bom = await prisma.bom.findUnique({
      where: { id: bomId },
      select: { tenantId: true },
    });

    if (!bom) {
      throw new Error('BOM not found');
    }

    return bom.tenantId;
  }
}