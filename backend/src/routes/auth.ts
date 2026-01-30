import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const authRoutes = async (fastify: FastifyInstance) => {
  // Login route
  fastify.post('/login', async (request: FastifyRequest<{ Body: { email: string; password: string } }>, reply: FastifyReply) => {
    try {
      const { email, password } = request.body;

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          tenant: true,
          role: true,
        },
      });

      if (!user || !user.isActive) {
        reply.status(401).send({ error: 'Invalid credentials' });
        return;
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        reply.status(401).send({ error: 'Invalid credentials' });
        return;
      }

      // Generate JWT token
      const token = await fastify.jwt.sign({
        userId: user.id,
        email: user.email,
        tenantId: user.tenantId,
        roleId: user.roleId,
      });

      reply.send({
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          tenantId: user.tenantId,
          tenantName: user.tenant.name,
          roleId: user.roleId,
        },
      });
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Register route (for tenant signup)
  fastify.post('/register', async (request: FastifyRequest<{ Body: { email: string; password: string; firstName: string; lastName: string; tenantName: string } }>, reply: FastifyReply) => {
    try {
      const { email, password, firstName, lastName, tenantName } = request.body;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        reply.status(409).send({ error: 'User already exists' });
        return;
      }

      // Create a new tenant
      const tenant = await prisma.tenant.create({
        data: {
          name: tenantName,
          subdomain: tenantName.toLowerCase().replace(/\s+/g, '-'),
          schemaName: `tenant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Unique schema name
          isActive: true,
        },
      });

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create admin user for the tenant
      const user = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          passwordHash: hashedPassword,
          tenantId: tenant.id,
          roleId: 'admin', // This would typically come from a predefined role
          username: email.split('@')[0],
        },
        include: {
          tenant: true,
          role: true,
        },
      });

      // Generate JWT token
      const token = await fastify.jwt.sign({
        userId: user.id,
        email: user.email,
        tenantId: user.tenantId,
        roleId: user.roleId,
      });

      reply.status(201).send({
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          tenantId: user.tenantId,
          tenantName: user.tenant.name,
          roleId: user.roleId,
        },
      });
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Verify token route
  fastify.get('/verify', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const user = (request as any).user;
      reply.send({ valid: true, user });
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};