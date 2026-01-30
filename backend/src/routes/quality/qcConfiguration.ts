import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { QCConfigurationService } from '../../services/quality/qcConfigurationService';
import { CreateQCConfigurationData, UpdateQCConfigurationData } from '../../services/quality/qcConfigurationService';

const qcConfigurationService = new QCConfigurationService();

export const qcConfigurationRoutes = async (fastify: FastifyInstance) => {
  // Get all QC configurations for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const configurations = await qcConfigurationService.getQCConfigurationsByTenant(tenantId, status as any);

      reply.send(configurations);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get QC configuration by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const configuration = await qcConfigurationService.getQCConfigurationById(id);

      if (!configuration) {
        reply.status(404).send({ error: 'QC configuration not found' });
        return;
      }

      // Verify configuration belongs to current tenant
      if (configuration.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(configuration);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create QC configuration
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateQCConfigurationData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const configurationData = {
        ...request.body,
        tenantId,
      };

      const configuration = await qcConfigurationService.createQCConfiguration(configurationData);

      reply.status(201).send(configuration);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update QC configuration
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateQCConfigurationData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const configuration = await qcConfigurationService.getQCConfigurationById(id);

      if (!configuration) {
        reply.status(404).send({ error: 'QC configuration not found' });
        return;
      }

      // Verify configuration belongs to current tenant
      if (configuration.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedConfiguration = await qcConfigurationService.updateQCConfiguration(id, updateData);

      reply.send(updatedConfiguration);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete QC configuration (archive)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const configuration = await qcConfigurationService.getQCConfigurationById(id);

      if (!configuration) {
        reply.status(404).send({ error: 'QC configuration not found' });
        return;
      }

      // Verify configuration belongs to current tenant
      if (configuration.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedConfiguration = await qcConfigurationService.deleteQCConfiguration(id);

      reply.send(deletedConfiguration);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};