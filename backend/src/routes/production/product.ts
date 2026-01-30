import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ProductService } from '../services/productService';
import { CreateProductData, UpdateProductData, CreateCategoryData, UpdateCategoryData, CreateBOMData, UpdateBOMData, CreateBOMItemData, UpdateBOMItemData } from '../services/productService';

const productService = new ProductService();

export const productRoutes = async (fastify: FastifyInstance) => {
  // Get all products for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const products = await productService.getProductsByTenant(tenantId, status as any);

      reply.send(products);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get product by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const product = await productService.getProductById(id);

      if (!product) {
        reply.status(404).send({ error: 'Product not found' });
        return;
      }

      // Verify product belongs to current tenant
      if (product.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(product);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create product
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateProductData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const productData = {
        ...request.body,
        tenantId,
      };

      const product = await productService.createProduct(productData);

      reply.status(201).send(product);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update product
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateProductData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const product = await productService.getProductById(id);

      if (!product) {
        reply.status(404).send({ error: 'Product not found' });
        return;
      }

      // Verify product belongs to current tenant
      if (product.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedProduct = await productService.updateProduct(id, updateData);

      reply.send(updatedProduct);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete product (discontinue)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const product = await productService.getProductById(id);

      if (!product) {
        reply.status(404).send({ error: 'Product not found' });
        return;
      }

      // Verify product belongs to current tenant
      if (product.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedProduct = await productService.deleteProduct(id);

      reply.send(deletedProduct);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get product by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const product = await productService.getProductByCode(code);

      if (!product) {
        reply.status(404).send({ error: 'Product not found' });
        return;
      }

      // Verify product belongs to current tenant
      if (product.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(product);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const categoryRoutes = async (fastify: FastifyInstance) => {
  // Get all categories for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const categories = await productService.getCategoriesByTenant(tenantId);

      reply.send(categories);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get category by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const category = await productService.getCategoryById(id);

      if (!category) {
        reply.status(404).send({ error: 'Category not found' });
        return;
      }

      // Verify category belongs to current tenant
      if (category.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(category);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create category
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateCategoryData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const categoryData = {
        ...request.body,
        tenantId,
      };

      const category = await productService.createCategory(categoryData);

      reply.status(201).send(category);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update category
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateCategoryData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const category = await productService.getCategoryById(id);

      if (!category) {
        reply.status(404).send({ error: 'Category not found' });
        return;
      }

      // Verify category belongs to current tenant
      if (category.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedCategory = await productService.updateCategory(id, updateData);

      reply.send(updatedCategory);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete category
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const category = await productService.getCategoryById(id);

      if (!category) {
        reply.status(404).send({ error: 'Category not found' });
        return;
      }

      // Verify category belongs to current tenant
      if (category.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedCategory = await productService.deleteCategory(id);

      reply.send(deletedCategory);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const bomRoutes = async (fastify: FastifyInstance) => {
  // Get BOM by product ID
  fastify.get('/product/:productId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { productId: string } }>, reply: FastifyReply) => {
    try {
      const { productId } = request.params;

      const bom = await productService.getBOMByProductId(productId);

      if (!bom) {
        reply.status(404).send({ error: 'BOM not found' });
        return;
      }

      // Verify BOM belongs to current tenant
      if (bom.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(bom);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get BOM by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const bom = await productService.getBOMById(id);

      if (!bom) {
        reply.status(404).send({ error: 'BOM not found' });
        return;
      }

      // Verify BOM belongs to current tenant
      if (bom.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(bom);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create BOM
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateBOMData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const bomData = {
        ...request.body,
        tenantId,
      };

      const bom = await productService.createBOM(bomData);

      reply.status(201).send(bom);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update BOM
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateBOMData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const bom = await productService.getBOMById(id);

      if (!bom) {
        reply.status(404).send({ error: 'BOM not found' });
        return;
      }

      // Verify BOM belongs to current tenant
      if (bom.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedBom = await productService.updateBOM(id, updateData);

      reply.send(updatedBom);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const bomItemRoutes = async (fastify: FastifyInstance) => {
  // Get BOM item by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const bomItem = await productService.getBOMItemById(id);

      if (!bomItem) {
        reply.status(404).send({ error: 'BOM item not found' });
        return;
      }

      // Verify BOM item belongs to current tenant
      const bom = await productService.getBOMById(bomItem.bomId);
      if (!bom || bom.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(bomItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create BOM item
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateBOMItemData }>, reply: FastifyReply) => {
    try {
      // We need to get the tenant ID from the BOM
      const bomId = request.body.bomId;
      const bom = await productService.getBOMById(bomId);
      
      if (!bom) {
        reply.status(404).send({ error: 'BOM not found' });
        return;
      }

      // Verify BOM belongs to current tenant
      if (bom.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const bomItemData = request.body;
      const bomItem = await productService.createBOMItem(bomItemData);

      reply.status(201).send(bomItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update BOM item
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateBOMItemData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const bomItem = await productService.getBOMItemById(id);

      if (!bomItem) {
        reply.status(404).send({ error: 'BOM item not found' });
        return;
      }

      // Verify BOM item belongs to current tenant
      const bom = await productService.getBOMById(bomItem.bomId);
      if (!bom || bom.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedBomItem = await productService.updateBOMItem(id, updateData);

      reply.send(updatedBomItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete BOM item
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const bomItem = await productService.getBOMItemById(id);

      if (!bomItem) {
        reply.status(404).send({ error: 'BOM item not found' });
        return;
      }

      // Verify BOM item belongs to current tenant
      const bom = await productService.getBOMById(bomItem.bomId);
      if (!bom || bom.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedBomItem = await productService.deleteBOMItem(id);

      reply.send(deletedBomItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};