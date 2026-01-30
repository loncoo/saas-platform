import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { QCResultService } from '../../services/quality/qcResultService';
import { QCDefectService } from '../../services/quality/qcDefectService';
import { QCStatisticsService } from '../../services/quality/qcStatisticsService';
import { CreateQCResultData, UpdateQCResultData } from '../../services/quality/qcResultService';
import { CreateQCDefectData, UpdateQCDefectData } from '../../services/quality/qcDefectService';

const qcResultService = new QCResultService();
const qcDefectService = new QCDefectService();
const qcStatisticsService = new QCStatisticsService();

export const qcResultRoutes = async (fastify: FastifyInstance) => {
  // Get all QC results for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const results = await qcResultService.getQCResultsByTenant(tenantId, status as any);

      reply.send(results);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get QC results by task
  fastify.get('/task/:taskId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { taskId: string } }>, reply: FastifyReply) => {
    try {
      const { taskId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify task belongs to current tenant
      const task = await qcResultService.getQCResultsByTask(taskId);
      if (task.length > 0 && task[0].qcTask.tenantId !== tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const results = await qcResultService.getQCResultsByTask(taskId);

      reply.send(results);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get QC result by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const result = await qcResultService.getQCResultById(id);

      if (!result) {
        reply.status(404).send({ error: 'QC result not found' });
        return;
      }

      // Verify result belongs to current tenant
      if (result.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(result);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create QC result
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateQCResultData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const resultData = {
        ...request.body,
        tenantId,
        inspectedBy: (request as any).user.userId, // Set the inspector to the current user
      };

      const result = await qcResultService.createQCResult(resultData);

      reply.status(201).send(result);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update QC result
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateQCResultData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const result = await qcResultService.getQCResultById(id);

      if (!result) {
        reply.status(404).send({ error: 'QC result not found' });
        return;
      }

      // Verify result belongs to current tenant
      if (result.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedResult = await qcResultService.updateQCResult(id, updateData);

      reply.send(updatedResult);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Approve QC result
  fastify.patch('/:id/approve', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const result = await qcResultService.getQCResultById(id);

      if (!result) {
        reply.status(404).send({ error: 'QC result not found' });
        return;
      }

      // Verify result belongs to current tenant
      if (result.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const approvedResult = await qcResultService.approveQCResult(id);

      reply.send(approvedResult);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Reject QC result
  fastify.patch('/:id/reject', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const result = await qcResultService.getQCResultById(id);

      if (!result) {
        reply.status(404).send({ error: 'QC result not found' });
        return;
      }

      // Verify result belongs to current tenant
      if (result.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const rejectedResult = await qcResultService.rejectQCResult(id);

      reply.send(rejectedResult);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const qcDefectRoutes = async (fastify: FastifyInstance) => {
  // Get all QC defects for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const defects = await qcDefectService.getQCDefectsByTenant(tenantId, status as any);

      reply.send(defects);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get QC defects by result
  fastify.get('/result/:resultId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { resultId: string } }>, reply: FastifyReply) => {
    try {
      const { resultId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify result belongs to current tenant
      const result = await qcDefectService.getQCDefectsByResult(resultId);
      if (result.length > 0) {
        const firstDefect = await qcDefectService.getQCDefectById(result[0].id);
        if (firstDefect && firstDefect.qcResult.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const defects = await qcDefectService.getQCDefectsByResult(resultId);

      reply.send(defects);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get QC defect by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const defect = await qcDefectService.getQCDefectById(id);

      if (!defect) {
        reply.status(404).send({ error: 'QC defect not found' });
        return;
      }

      // Verify defect belongs to current tenant
      if (defect.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(defect);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create QC defect
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateQCDefectData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const defectData = {
        ...request.body,
        tenantId,
      };

      const defect = await qcDefectService.createQCDefect(defectData);

      reply.status(201).send(defect);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update QC defect
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateQCDefectData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const defect = await qcDefectService.getQCDefectById(id);

      if (!defect) {
        reply.status(404).send({ error: 'QC defect not found' });
        return;
      }

      // Verify defect belongs to current tenant
      if (defect.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedDefect = await qcDefectService.updateQCDefect(id, updateData);

      reply.send(updatedDefect);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Resolve QC defect
  fastify.patch('/:id/resolve', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const userId = (request as any).user.userId;

      const defect = await qcDefectService.getQCDefectById(id);

      if (!defect) {
        reply.status(404).send({ error: 'QC defect not found' });
        return;
      }

      // Verify defect belongs to current tenant
      if (defect.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const resolvedDefect = await qcDefectService.resolveQCDefect(id, userId);

      reply.send(resolvedDefect);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Close QC defect
  fastify.patch('/:id/close', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const defect = await qcDefectService.getQCDefectById(id);

      if (!defect) {
        reply.status(404).send({ error: 'QC defect not found' });
        return;
      }

      // Verify defect belongs to current tenant
      if (defect.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const closedDefect = await qcDefectService.closeQCDefect(id);

      reply.send(closedDefect);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const qcStatisticsRoutes = async (fastify: FastifyInstance) => {
  // Get QC statistics by tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for date range
      const { startDate, endDate } = request.query as { startDate?: string; endDate?: string };

      const start = startDate ? new Date(startDate) : undefined;
      const end = endDate ? new Date(endDate) : undefined;

      const statistics = await qcStatisticsService.getQCStatisticsByTenant(tenantId, start, end);

      reply.send(statistics);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get latest QC statistics for tenant
  fastify.get('/latest', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const statistics = await qcStatisticsService.getLatestQCStatisticsByTenant(tenantId);

      reply.send(statistics);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Generate QC statistics for a date range
  fastify.post('/generate', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: { startDate: string; endDate: string } }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const { startDate, endDate } = request.body;

      const statistics = await qcStatisticsService.generateQCStatistics(
        tenantId,
        new Date(startDate),
        new Date(endDate)
      );

      reply.status(201).send(statistics);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};