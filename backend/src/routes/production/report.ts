import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ProductionService } from '../services/productionService';
import { CreateReportData, UpdateReportData } from '../services/productionService';

const productionService = new ProductionService();

export const reportRoutes = async (fastify: FastifyInstance) => {
  // Get all reports for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // For now, we'll return an empty array as we need to implement the method in the service
      // This would typically get all reports for the tenant
      reply.send([]);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get reports for a specific work order
  fastify.get('/workorder/:workOrderId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { workOrderId: string } }>, reply: FastifyReply) => {
    try {
      const { workOrderId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify work order belongs to current tenant
      const workOrder = await productionService.getWorkOrderById(workOrderId);
      if (!workOrder || workOrder.tenantId !== tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const reports = await productionService.getReportsByWorkOrder(workOrderId);

      reply.send(reports);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get report by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const report = await productionService.getReportById(id);

      if (!report) {
        reply.status(404).send({ error: 'Report not found' });
        return;
      }

      // Verify report belongs to current tenant
      if (report.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(report);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create report
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateReportData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId and reportedBy (from current user) to the request body
      const reportData = {
        ...request.body,
        tenantId,
        reportedBy: (request as any).user.userId,
      };

      const report = await productionService.createReport(reportData);

      reply.status(201).send(report);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update report
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateReportData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const report = await productionService.getReportById(id);

      if (!report) {
        reply.status(404).send({ error: 'Report not found' });
        return;
      }

      // Verify report belongs to current tenant
      if (report.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedReport = await productionService.updateReport(id, updateData);

      reply.send(updatedReport);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete report (not implemented - we'll soft delete by changing status)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const report = await productionService.getReportById(id);

      if (!report) {
        reply.status(404).send({ error: 'Report not found' });
        return;
      }

      // Verify report belongs to current tenant
      if (report.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      // For now, we'll just update the status to rejected to indicate deletion
      const updatedReport = await productionService.updateReport(id, { status: 'REJECTED' });

      reply.send(updatedReport);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};