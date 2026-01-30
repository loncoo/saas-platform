import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ProductionService } from '../services/productionService';
import { CreateWorkOrderData, UpdateWorkOrderData } from '../services/productionService';

const productionService = new ProductionService();

export const workOrderRoutes = async (fastify: FastifyInstance) => {
  // Get all work orders for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const workOrders = await productionService.getWorkOrdersByTenant(tenantId, status as any);

      reply.send(workOrders);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get work order by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const workOrder = await productionService.getWorkOrderById(id);

      if (!workOrder) {
        reply.status(404).send({ error: 'Work order not found' });
        return;
      }

      // Verify work order belongs to current tenant
      if (workOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(workOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create work order
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateWorkOrderData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const workOrderData = {
        ...request.body,
        tenantId,
      };

      const workOrder = await productionService.createWorkOrder(workOrderData);

      reply.status(201).send(workOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update work order
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateWorkOrderData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const workOrder = await productionService.getWorkOrderById(id);

      if (!workOrder) {
        reply.status(404).send({ error: 'Work order not found' });
        return;
      }

      // Verify work order belongs to current tenant
      if (workOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedWorkOrder = await productionService.updateWorkOrder(id, updateData);

      reply.send(updatedWorkOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete work order (cancel)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const workOrder = await productionService.getWorkOrderById(id);

      if (!workOrder) {
        reply.status(404).send({ error: 'Work order not found' });
        return;
      }

      // Verify work order belongs to current tenant
      if (workOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedWorkOrder = await productionService.deleteWorkOrder(id);

      reply.send(deletedWorkOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Start work order
  fastify.patch('/:id/start', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const workOrder = await productionService.getWorkOrderById(id);

      if (!workOrder) {
        reply.status(404).send({ error: 'Work order not found' });
        return;
      }

      // Verify work order belongs to current tenant
      if (workOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const startedWorkOrder = await productionService.startWorkOrder(id);

      reply.send(startedWorkOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Complete work order
  fastify.patch('/:id/complete', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const workOrder = await productionService.getWorkOrderById(id);

      if (!workOrder) {
        reply.status(404).send({ error: 'Work order not found' });
        return;
      }

      // Verify work order belongs to current tenant
      if (workOrder.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const completedWorkOrder = await productionService.completeWorkOrder(id);

      reply.send(completedWorkOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};