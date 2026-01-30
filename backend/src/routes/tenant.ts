import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const tenantRoutes = async (fastify: FastifyInstance) => {
  // Get all tenants (admin only)
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // TODO: Add admin role check
      const tenants = await prisma.tenant.findMany({
        include: {
          settings: true,
        },
      });
      reply.send(tenants);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get current tenant
  fastify.get('/current', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        include: {
          settings: true,
        },
      });

      if (!tenant) {
        reply.status(404).send({ error: 'Tenant not found' });
        return;
      }

      reply.send(tenant);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create tenant (admin only)
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: { name: string; subdomain: string } }>, reply: FastifyReply) => {
    try {
      // TODO: Add admin role check
      const { name, subdomain } = request.body;

      // Validate unique subdomain
      const existingTenant = await prisma.tenant.findUnique({
        where: { subdomain },
      });

      if (existingTenant) {
        reply.status(409).send({ error: 'Subdomain already taken' });
        return;
      }

      const tenant = await prisma.tenant.create({
        data: {
          name,
          subdomain,
          schemaName: `tenant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Unique schema name
          isActive: true,
        },
      });

      reply.status(201).send(tenant);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update tenant
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: { name?: string; isActive?: boolean } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const { name, isActive } = request.body;

      // Verify user has access to this tenant
      const tenantId = (request as any).tenantId;
      if (tenantId !== id) {
        // TODO: Add admin role check for cross-tenant updates
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedTenant = await prisma.tenant.update({
        where: { id },
        data: {
          ...(name && { name }),
          ...(typeof isActive !== 'undefined' && { isActive }),
        },
      });

      reply.send(updatedTenant);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete tenant (admin only)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      // TODO: Add admin role check
      const { id } = request.params;

      await prisma.tenant.update({
        where: { id },
        data: { isActive: false }, // Soft delete
      });

      reply.status(204).send();
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};