import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { GoodsReceiptService } from '../../services/procurement/goodsReceiptService';
import { CreateGoodsReceiptData, UpdateGoodsReceiptData, CreateGoodsReceiptItemData, UpdateGoodsReceiptItemData } from '../../services/procurement/goodsReceiptService';

const goodsReceiptService = new GoodsReceiptService();

export const goodsReceiptRoutes = async (fastify: FastifyInstance) => {
  // Get all goods receipts for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const goodsReceipts = await goodsReceiptService.getGoodsReceiptsByTenant(tenantId, status as any);

      reply.send(goodsReceipts);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get goods receipts by purchase order
  fastify.get('/purchaseorder/:purchaseOrderId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { purchaseOrderId: string } }>, reply: FastifyReply) => {
    try {
      const { purchaseOrderId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify purchase order belongs to current tenant
      const goodsReceipts = await goodsReceiptService.getGoodsReceiptsByPurchaseOrder(purchaseOrderId);
      if (goodsReceipts.length > 0) {
        const firstReceipt = goodsReceipts[0];
        if (firstReceipt.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const receipts = await goodsReceiptService.getGoodsReceiptsByPurchaseOrder(purchaseOrderId);

      reply.send(receipts);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get goods receipt by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const goodsReceipt = await goodsReceiptService.getGoodsReceiptById(id);

      if (!goodsReceipt) {
        reply.status(404).send({ error: 'Goods receipt not found' });
        return;
      }

      // Verify goods receipt belongs to current tenant
      if (goodsReceipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(goodsReceipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create goods receipt
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateGoodsReceiptData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId and receivedBy (current user) to the request body
      const goodsReceiptData = {
        ...request.body,
        tenantId,
        receivedBy: (request as any).user.userId,
      };

      const goodsReceipt = await goodsReceiptService.createGoodsReceipt(goodsReceiptData);

      reply.status(201).send(goodsReceipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update goods receipt
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateGoodsReceiptData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const goodsReceipt = await goodsReceiptService.getGoodsReceiptById(id);

      if (!goodsReceipt) {
        reply.status(404).send({ error: 'Goods receipt not found' });
        return;
      }

      // Verify goods receipt belongs to current tenant
      if (goodsReceipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedGoodsReceipt = await goodsReceiptService.updateGoodsReceipt(id, updateData);

      reply.send(updatedGoodsReceipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const goodsReceiptItemRoutes = async (fastify: FastifyInstance) => {
  // Get goods receipt item by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const goodsReceiptItem = await goodsReceiptService.getGoodsReceiptItemById(id);

      if (!goodsReceiptItem) {
        reply.status(404).send({ error: 'Goods receipt item not found' });
        return;
      }

      // Verify goods receipt item belongs to current tenant
      const goodsReceipt = await goodsReceiptService.getGoodsReceiptById(goodsReceiptItem.goodsReceiptId);
      if (!goodsReceipt || goodsReceipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(goodsReceiptItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create goods receipt item
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateGoodsReceiptItemData }>, reply: FastifyReply) => {
    try {
      // We need to get the tenant ID from the goods receipt
      const goodsReceiptId = request.body.goodsReceiptId;
      const goodsReceipt = await goodsReceiptService.getGoodsReceiptById(goodsReceiptId);
      
      if (!goodsReceipt) {
        reply.status(404).send({ error: 'Goods receipt not found' });
        return;
      }

      // Verify goods receipt belongs to current tenant
      if (goodsReceipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const goodsReceiptItemData = request.body;
      const goodsReceiptItem = await goodsReceiptService.createGoodsReceiptItem(goodsReceiptItemData);

      reply.status(201).send(goodsReceiptItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update goods receipt item
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateGoodsReceiptItemData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const goodsReceiptItem = await goodsReceiptService.getGoodsReceiptItemById(id);

      if (!goodsReceiptItem) {
        reply.status(404).send({ error: 'Goods receipt item not found' });
        return;
      }

      // Verify goods receipt item belongs to current tenant
      const goodsReceipt = await goodsReceiptService.getGoodsReceiptById(goodsReceiptItem.goodsReceiptId);
      if (!goodsReceipt || goodsReceipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedGoodsReceiptItem = await goodsReceiptService.updateGoodsReceiptItem(id, updateData);

      reply.send(updatedGoodsReceiptItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete goods receipt item
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const goodsReceiptItem = await goodsReceiptService.getGoodsReceiptItemById(id);

      if (!goodsReceiptItem) {
        reply.status(404).send({ error: 'Goods receipt item not found' });
        return;
      }

      // Verify goods receipt item belongs to current tenant
      const goodsReceipt = await goodsReceiptService.getGoodsReceiptById(goodsReceiptItem.goodsReceiptId);
      if (!goodsReceipt || goodsReceipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedGoodsReceiptItem = await goodsReceiptService.deleteGoodsReceiptItem(id);

      reply.send(deletedGoodsReceiptItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};