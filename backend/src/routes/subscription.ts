import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient, SubscriptionStatus } from '@prisma/client';

const prisma = new PrismaClient();

export const subscriptionRoutes = async (fastify: FastifyInstance) => {
  // Get all subscriptions for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const subscriptions = await prisma.subscription.findMany({
        where: { tenantId },
        include: {
          tenant: true,
          plan: true,
        },
      });

      reply.send(subscriptions);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get current tenant's subscription
  fastify.get('/current', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const subscription = await prisma.subscription.findFirst({
        where: {
          tenantId,
          status: {
            in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PENDING],
          },
        },
        include: {
          tenant: true,
          plan: true,
        },
      });

      reply.send(subscription);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create subscription
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: { planId: string; startDate: string; billingCycle?: string; autoRenew?: boolean } }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const { planId, startDate, billingCycle = 'MONTHLY', autoRenew = true } = request.body;

      // Get the plan details
      const plan = await prisma.plan.findUnique({
        where: { id: planId },
      });

      if (!plan) {
        reply.status(404).send({ error: 'Plan not found' });
        return;
      }

      // Check if tenant already has an active subscription
      const existingSubscription = await prisma.subscription.findFirst({
        where: {
          tenantId,
          status: {
            in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PENDING],
          },
        },
      });

      if (existingSubscription) {
        reply.status(409).send({ error: 'Tenant already has an active subscription' });
        return;
      }

      const subscription = await prisma.subscription.create({
        data: {
          tenantId,
          planId,
          status: SubscriptionStatus.PENDING,
          startDate: new Date(startDate),
          billingCycle: billingCycle as any,
          autoRenew,
          amount: plan.price,
          currency: plan.currency,
        },
      });

      reply.status(201).send(subscription);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update subscription
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: { planId?: string; status?: string; autoRenew?: boolean; endDate?: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const { planId, status, autoRenew, endDate } = request.body;

      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify subscription belongs to current tenant
      const subscription = await prisma.subscription.findFirst({
        where: {
          id,
          tenantId,
        },
      });

      if (!subscription) {
        reply.status(404).send({ error: 'Subscription not found in current tenant' });
        return;
      }

      const updatedSubscription = await prisma.subscription.update({
        where: { id },
        data: {
          ...(planId && { planId }),
          ...(status && { status: status as any }),
          ...(typeof autoRenew !== 'undefined' && { autoRenew }),
          ...(endDate && { endDate: new Date(endDate) }),
        },
      });

      reply.send(updatedSubscription);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Cancel subscription
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify subscription belongs to current tenant
      const subscription = await prisma.subscription.findFirst({
        where: {
          id,
          tenantId,
        },
      });

      if (!subscription) {
        reply.status(404).send({ error: 'Subscription not found in current tenant' });
        return;
      }

      const updatedSubscription = await prisma.subscription.update({
        where: { id },
        data: {
          status: SubscriptionStatus.CANCELLED,
          endDate: new Date(),
        },
      });

      reply.send(updatedSubscription);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};