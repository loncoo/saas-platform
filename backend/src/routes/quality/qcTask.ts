import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { QCTaskService } from '../../services/quality/qcTaskService';
import { CreateQCTaskData, UpdateQCTaskData } from '../../services/quality/qcTaskService';

const qcTaskService = new QCTaskService();

export const qcTaskRoutes = async (fastify: FastifyInstance) => {
  // Get all QC tasks for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const tasks = await qcTaskService.getQCTasksByTenant(tenantId, status as any);

      reply.send(tasks);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get QC task by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await qcTaskService.getQCTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'QC task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(task);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create QC task
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateQCTaskData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const taskData = {
        ...request.body,
        tenantId,
      };

      const task = await qcTaskService.createQCTask(taskData);

      reply.status(201).send(task);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update QC task
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateQCTaskData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const task = await qcTaskService.getQCTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'QC task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedTask = await qcTaskService.updateQCTask(id, updateData);

      reply.send(updatedTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete QC task (cancel)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await qcTaskService.getQCTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'QC task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedTask = await qcTaskService.deleteQCTask(id);

      reply.send(deletedTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Start QC task
  fastify.patch('/:id/start', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await qcTaskService.getQCTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'QC task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const startedTask = await qcTaskService.startQCTask(id);

      reply.send(startedTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Complete QC task
  fastify.patch('/:id/complete', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await qcTaskService.getQCTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'QC task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const completedTask = await qcTaskService.completeQCTask(id);

      reply.send(completedTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};