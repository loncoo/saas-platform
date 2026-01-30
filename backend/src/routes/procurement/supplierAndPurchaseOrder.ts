import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { SupplierService } from '../../services/procurement/supplierService';
import { PurchaseOrderService } from '../../services/procurement/purchaseOrderService';
import { CreateSupplierData, UpdateSupplierData } from '../../services/procurement/supplierService';
import { CreatePurchaseOrderData, UpdatePurchaseOrderData, CreatePurchaseItemData, UpdatePurchaseItemData } from '../../services/procurement/purchaseOrderService';

const supplierService = new SupplierService();
const purchaseOrderService = new PurchaseOrderService();

export const supplierRoutes = async (fastify: FastifyInstance) => {
  // Get all suppliers for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const suppliers = await supplierService.getSuppliersByTenant(tenantId, status as any);

      reply.send(suppliers);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get supplier by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const supplier = await supplierService.getSupplierById(id);

      if (!supplier) {
        reply.status(404).send({ error: 'Supplier not found' });
        return;
      }

      // Verify supplier belongs to current tenant
      if (supplier.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(supplier);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create supplier
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateSupplierData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const supplierData = {
        ...request.body,
        tenantId,
      };

      const supplier = await supplierService.createSupplier(supplierData);

      reply.status(201).send(supplier);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update supplier
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateSupplierData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const supplier = await supplierService.getSupplierById(id);

      if (!supplier) {
        reply.status(404).send({ error: 'Supplier not found' });
        return;
      }

      // Verify supplier belongs to current tenant
      if (supplier.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedSupplier = await supplierService.updateSupplier(id, updateData);

      reply.send(updatedSupplier);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete supplier (set status to inactive)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const supplier = await supplierService.getSupplierById(id);

      if (!supplier) {
        reply.status(404).send({ error: 'Supplier not found' });
        return;
      }

      // Verify supplier belongs to current tenant
      if (supplier.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedSupplier = await supplierService.deleteSupplier(id);

      reply.send(deletedSupplier);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get supplier by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const supplier = await supplierService.getSupplierByCode(code);

      if (!supplier) {
        reply.status(404).send({ error: 'Supplier not found' });
        return;
      }

      // Verify supplier belongs to current tenant
      if (supplier.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(supplier);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const purchaseOrderRoutes = async (fastify: FastifyInstance) => {
  // Get all purchase orders for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const purchaseOrders = await purchaseOrderService.getPurchaseOrdersByTenant(tenantId, status as any);

      reply.send(purchaseOrders);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get purchase order by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(id);

      if (!purchaseOrder) {
        reply.status(404).send({ error: 'Purchase order not found' });
        return;
      }

      // Verify purchase order belongs to current tenant
      if (purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(purchaseOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create purchase order
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreatePurchaseOrderData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const purchaseOrderData = {
        ...request.body,
        tenantId,
      };

      const purchaseOrder = await purchaseOrderService.createPurchaseOrder(purchaseOrderData);

      reply.status(201).send(purchaseOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update purchase order
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdatePurchaseOrderData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(id);

      if (!purchaseOrder) {
        reply.status(404).send({ error: 'Purchase order not found' });
        return;
      }

      // Verify purchase order belongs to current tenant
      if (purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedPurchaseOrder = await purchaseOrderService.updatePurchaseOrder(id, updateData);

      reply.send(updatedPurchaseOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete purchase order (set status to cancelled)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(id);

      if (!purchaseOrder) {
        reply.status(404).send({ error: 'Purchase order not found' });
        return;
      }

      // Verify purchase order belongs to current tenant
      if (purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedPurchaseOrder = await purchaseOrderService.deletePurchaseOrder(id);

      reply.send(deletedPurchaseOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Confirm purchase order
  fastify.patch('/:id/confirm', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(id);

      if (!purchaseOrder) {
        reply.status(404).send({ error: 'Purchase order not found' });
        return;
      }

      // Verify purchase order belongs to current tenant
      if (purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const confirmedPurchaseOrder = await purchaseOrderService.confirmPurchaseOrder(id);

      reply.send(confirmedPurchaseOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Receive purchase order
  fastify.patch('/:id/receive', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(id);

      if (!purchaseOrder) {
        reply.status(404).send({ error: 'Purchase order not found' });
        return;
      }

      // Verify purchase order belongs to current tenant
      if (purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const receivedPurchaseOrder = await purchaseOrderService.receivePurchaseOrder(id);

      reply.send(receivedPurchaseOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const purchaseItemRoutes = async (fastify: FastifyInstance) => {
  // Get purchase item by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const purchaseItem = await purchaseOrderService.getPurchaseItemById(id);

      if (!purchaseItem) {
        reply.status(404).send({ error: 'Purchase item not found' });
        return;
      }

      // Verify purchase item belongs to current tenant
      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(purchaseItem.purchaseOrderId);
      if (!purchaseOrder || purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(purchaseItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create purchase item
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreatePurchaseItemData }>, reply: FastifyReply) => {
    try {
      // We need to get the tenant ID from the purchase order
      const purchaseOrderId = request.body.purchaseOrderId;
      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(purchaseOrderId);
      
      if (!purchaseOrder) {
        reply.status(404).send({ error: 'Purchase order not found' });
        return;
      }

      // Verify purchase order belongs to current tenant
      if (purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const purchaseItemData = request.body;
      const purchaseItem = await purchaseOrderService.createPurchaseItem(purchaseItemData);

      reply.status(201).send(purchaseItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update purchase item
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdatePurchaseItemData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const purchaseItem = await purchaseOrderService.getPurchaseItemById(id);

      if (!purchaseItem) {
        reply.status(404).send({ error: 'Purchase item not found' });
        return;
      }

      // Verify purchase item belongs to current tenant
      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(purchaseItem.purchaseOrderId);
      if (!purchaseOrder || purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedPurchaseItem = await purchaseOrderService.updatePurchaseItem(id, updateData);

      reply.send(updatedPurchaseItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete purchase item
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const purchaseItem = await purchaseOrderService.getPurchaseItemById(id);

      if (!purchaseItem) {
        reply.status(404).send({ error: 'Purchase item not found' });
        return;
      }

      // Verify purchase item belongs to current tenant
      const purchaseOrder = await purchaseOrderService.getPurchaseOrderById(purchaseItem.purchaseOrderId);
      if (!purchaseOrder || purchaseOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedPurchaseItem = await purchaseOrderService.deletePurchaseItem(id);

      reply.send(deletedPurchaseItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};