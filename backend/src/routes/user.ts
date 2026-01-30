import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const userRoutes = async (fastify: FastifyInstance) => {
  // Get all users for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const users = await prisma.user.findMany({
        where: { tenantId },
        include: {
          role: true,
        },
      });

      reply.send(users);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get current user
  fastify.get('/me', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const userId = (request as any).user.userId;
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          role: true,
          tenant: true,
        },
      });

      if (!user) {
        reply.status(404).send({ error: 'User not found' });
        return;
      }

      reply.send(user);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create user
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: { email: string; firstName: string; lastName: string; password: string; roleId: string } }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const { email, firstName, lastName, password, roleId } = request.body;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        reply.status(409).send({ error: 'User already exists' });
        return;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          passwordHash: hashedPassword,
          roleId,
          tenantId,
        },
      });

      reply.status(201).send(user);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update user
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: { firstName?: string; lastName?: string; roleId?: string; isActive?: boolean } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const { firstName, lastName, roleId, isActive } = request.body;

      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify user belongs to current tenant
      const user = await prisma.user.findFirst({
        where: {
          id,
          tenantId,
        },
      });

      if (!user) {
        reply.status(404).send({ error: 'User not found in current tenant' });
        return;
      }

      const updatedUser = await prisma.user.update({
        where: { id },
        data: {
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(roleId && { roleId }),
          ...(typeof isActive !== 'undefined' && { isActive }),
        },
      });

      reply.send(updatedUser);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete user
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify user belongs to current tenant
      const user = await prisma.user.findFirst({
        where: {
          id,
          tenantId,
        },
      });

      if (!user) {
        reply.status(404).send({ error: 'User not found in current tenant' });
        return;
      }

      await prisma.user.update({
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