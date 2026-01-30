import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ContractService } from '../../services/sales/contractService';
import { CreateContractData, UpdateContractData } from '../../services/sales/contractService';

const contractService = new ContractService();

export const contractRoutes = async (fastify: FastifyInstance) => {
  // Get all contracts for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const contracts = await contractService.getContractsByTenant(tenantId, status as any);

      reply.send(contracts);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get contract by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const contract = await contractService.getContractById(id);

      if (!contract) {
        reply.status(404).send({ error: 'Contract not found' });
        return;
      }

      // Verify contract belongs to current tenant
      if (contract.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(contract);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create contract
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateContractData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const contractData = {
        ...request.body,
        tenantId,
      };

      const contract = await contractService.createContract(contractData);

      reply.status(201).send(contract);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update contract
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateContractData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const contract = await contractService.getContractById(id);

      if (!contract) {
        reply.status(404).send({ error: 'Contract not found' });
        return;
      }

      // Verify contract belongs to current tenant
      if (contract.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedContract = await contractService.updateContract(id, updateData);

      reply.send(updatedContract);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete contract (set status to terminated)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const contract = await contractService.getContractById(id);

      if (!contract) {
        reply.status(404).send({ error: 'Contract not found' });
        return;
      }

      // Verify contract belongs to current tenant
      if (contract.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedContract = await contractService.deleteContract(id);

      reply.send(deletedContract);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};