import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { CustomerService } from '../../services/sales/customerService';
import { CreateCustomerData, UpdateCustomerData } from '../../services/sales/customerService';

const customerService = new CustomerService();

export const customerRoutes = async (fastify: FastifyInstance) => {
  // Get all customers for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const customers = await customerService.getCustomersByTenant(tenantId, status as any);

      reply.send(customers);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get customer by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const customer = await customerService.getCustomerById(id);

      if (!customer) {
        reply.status(404).send({ error: 'Customer not found' });
        return;
      }

      // Verify customer belongs to current tenant
      if (customer.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(customer);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create customer
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateCustomerData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const customerData = {
        ...request.body,
        tenantId,
      };

      const customer = await customerService.createCustomer(customerData);

      reply.status(201).send(customer);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update customer
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateCustomerData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const customer = await customerService.getCustomerById(id);

      if (!customer) {
        reply.status(404).send({ error: 'Customer not found' });
        return;
      }

      // Verify customer belongs to current tenant
      if (customer.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedCustomer = await customerService.updateCustomer(id, updateData);

      reply.send(updatedCustomer);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete customer (set status to inactive)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const customer = await customerService.getCustomerById(id);

      if (!customer) {
        reply.status(404).send({ error: 'Customer not found' });
        return;
      }

      // Verify customer belongs to current tenant
      if (customer.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedCustomer = await customerService.deleteCustomer(id);

      reply.send(deletedCustomer);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get customer by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const customer = await customerService.getCustomerByCode(code);

      if (!customer) {
        reply.status(404).send({ error: 'Customer not found' });
        return;
      }

      // Verify customer belongs to current tenant
      if (customer.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(customer);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};