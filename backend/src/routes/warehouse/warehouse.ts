import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { WarehouseService } from '../../services/warehouse/warehouseService';
import { CreateWarehouseData, UpdateWarehouseData } from '../../services/warehouse/warehouseService';

const warehouseService = new WarehouseService();

export const warehouseRoutes = async (fastify: FastifyInstance) => {
  // Get all warehouses for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const warehouses = await warehouseService.getWarehousesByTenant(tenantId, status as any);

      reply.send(warehouses);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get warehouse by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const warehouse = await warehouseService.getWarehouseById(id);

      if (!warehouse) {
        reply.status(404).send({ error: 'Warehouse not found' });
        return;
      }

      // Verify warehouse belongs to current tenant
      if (warehouse.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(warehouse);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create warehouse
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateWarehouseData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const warehouseData = {
        ...request.body,
        tenantId,
      };

      const warehouse = await warehouseService.createWarehouse(warehouseData);

      reply.status(201).send(warehouse);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update warehouse
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateWarehouseData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const warehouse = await warehouseService.getWarehouseById(id);

      if (!warehouse) {
        reply.status(404).send({ error: 'Warehouse not found' });
        return;
      }

      // Verify warehouse belongs to current tenant
      if (warehouse.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedWarehouse = await warehouseService.updateWarehouse(id, updateData);

      reply.send(updatedWarehouse);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete warehouse (set status to inactive)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const warehouse = await warehouseService.getWarehouseById(id);

      if (!warehouse) {
        reply.status(404).send({ error: 'Warehouse not found' });
        return;
      }

      // Verify warehouse belongs to current tenant
      if (warehouse.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedWarehouse = await warehouseService.deleteWarehouse(id);

      reply.send(deletedWarehouse);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get warehouse by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const warehouse = await warehouseService.getWarehouseByCode(code);

      if (!warehouse) {
        reply.status(404).send({ error: 'Warehouse not found' });
        return;
      }

      // Verify warehouse belongs to current tenant
      if (warehouse.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(warehouse);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};