import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { OutsourcingPartnerService } from '../../services/outsourcing/partnerService';
import { OutsourcingTaskService } from '../../services/outsourcing/taskService';
import { OutsourcingReceiptService } from '../../services/outsourcing/receiptService';
import { OutsourcingSettlementService } from '../../services/outsourcing/settlementService';
import { CreateOutsourcingPartnerData, UpdateOutsourcingPartnerData } from '../../services/outsourcing/partnerService';
import { CreateOutsourcingTaskData, UpdateOutsourcingTaskData } from '../../services/outsourcing/taskService';
import { CreateOutsourcingReceiptData, UpdateOutsourcingReceiptData } from '../../services/outsourcing/receiptService';
import { CreateOutsourcingSettlementData, UpdateOutsourcingSettlementData } from '../../services/outsourcing/settlementService';

const outsourcingPartnerService = new OutsourcingPartnerService();
const outsourcingTaskService = new OutsourcingTaskService();
const outsourcingReceiptService = new OutsourcingReceiptService();
const outsourcingSettlementService = new OutsourcingSettlementService();

export const outsourcingPartnerRoutes = async (fastify: FastifyInstance) => {
  // Get all outsourcing partners for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const partners = await outsourcingPartnerService.getOutsourcingPartnersByTenant(tenantId, status as any);

      reply.send(partners);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing partner by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const partner = await outsourcingPartnerService.getOutsourcingPartnerById(id);

      if (!partner) {
        reply.status(404).send({ error: 'Outsourcing partner not found' });
        return;
      }

      // Verify partner belongs to current tenant
      if (partner.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(partner);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create outsourcing partner
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateOutsourcingPartnerData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const partnerData = {
        ...request.body,
        tenantId,
      };

      const partner = await outsourcingPartnerService.createOutsourcingPartner(partnerData);

      reply.status(201).send(partner);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update outsourcing partner
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateOutsourcingPartnerData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const partner = await outsourcingPartnerService.getOutsourcingPartnerById(id);

      if (!partner) {
        reply.status(404).send({ error: 'Outsourcing partner not found' });
        return;
      }

      // Verify partner belongs to current tenant
      if (partner.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedPartner = await outsourcingPartnerService.updateOutsourcingPartner(id, updateData);

      reply.send(updatedPartner);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete outsourcing partner (set status to inactive)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const partner = await outsourcingPartnerService.getOutsourcingPartnerById(id);

      if (!partner) {
        reply.status(404).send({ error: 'Outsourcing partner not found' });
        return;
      }

      // Verify partner belongs to current tenant
      if (partner.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedPartner = await outsourcingPartnerService.deleteOutsourcingPartner(id);

      reply.send(deletedPartner);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing partner by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const partner = await outsourcingPartnerService.getOutsourcingPartnerByCode(code);

      if (!partner) {
        reply.status(404).send({ error: 'Outsourcing partner not found' });
        return;
      }

      // Verify partner belongs to current tenant
      if (partner.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(partner);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const outsourcingTaskRoutes = async (fastify: FastifyInstance) => {
  // Get all outsourcing tasks for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const tasks = await outsourcingTaskService.getOutsourcingTasksByTenant(tenantId, status as any);

      reply.send(tasks);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing tasks by work order
  fastify.get('/workorder/:workOrderId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { workOrderId: string } }>, reply: FastifyReply) => {
    try {
      const { workOrderId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify work order belongs to current tenant
      const workOrder = await outsourcingTaskService.getOutsourcingTasksByWorkOrder(workOrderId);
      if (workOrder.length > 0) {
        const firstTask = workOrder[0];
        if (firstTask.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const tasks = await outsourcingTaskService.getOutsourcingTasksByWorkOrder(workOrderId);

      reply.send(tasks);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing task by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await outsourcingTaskService.getOutsourcingTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'Outsourcing task not found' });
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

  // Create outsourcing task
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateOutsourcingTaskData }>, reply: FastifyReply) => {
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

      const task = await outsourcingTaskService.createOutsourcingTask(taskData);

      reply.status(201).send(task);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update outsourcing task
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateOutsourcingTaskData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const task = await outsourcingTaskService.getOutsourcingTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'Outsourcing task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedTask = await outsourcingTaskService.updateOutsourcingTask(id, updateData);

      reply.send(updatedTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Start outsourcing task
  fastify.patch('/:id/start', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await outsourcingTaskService.getOutsourcingTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'Outsourcing task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const startedTask = await outsourcingTaskService.startOutsourcingTask(id);

      reply.send(startedTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Complete outsourcing task
  fastify.patch('/:id/complete', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await outsourcingTaskService.getOutsourcingTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'Outsourcing task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const completedTask = await outsourcingTaskService.completeOutsourcingTask(id);

      reply.send(completedTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Cancel outsourcing task
  fastify.patch('/:id/cancel', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const task = await outsourcingTaskService.getOutsourcingTaskById(id);

      if (!task) {
        reply.status(404).send({ error: 'Outsourcing task not found' });
        return;
      }

      // Verify task belongs to current tenant
      if (task.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const canceledTask = await outsourcingTaskService.cancelOutsourcingTask(id);

      reply.send(canceledTask);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const outsourcingReceiptRoutes = async (fastify: FastifyInstance) => {
  // Get all outsourcing receipts for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const receipts = await outsourcingReceiptService.getOutsourcingReceiptsByTenant(tenantId, status as any);

      reply.send(receipts);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing receipts by task
  fastify.get('/task/:taskId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { taskId: string } }>, reply: FastifyReply) => {
    try {
      const { taskId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify task belongs to current tenant
      const taskReceipts = await outsourcingReceiptService.getOutsourcingReceiptsByTask(taskId);
      if (taskReceipts.length > 0) {
        const firstReceipt = taskReceipts[0];
        if (firstReceipt.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const receipts = await outsourcingReceiptService.getOutsourcingReceiptsByTask(taskId);

      reply.send(receipts);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing receipt by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const receipt = await outsourcingReceiptService.getOutsourcingReceiptById(id);

      if (!receipt) {
        reply.status(404).send({ error: 'Outsourcing receipt not found' });
        return;
      }

      // Verify receipt belongs to current tenant
      if (receipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(receipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create outsourcing receipt
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateOutsourcingReceiptData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId and receivedBy (current user) to the request body
      const receiptData = {
        ...request.body,
        tenantId,
        receivedBy: (request as any).user.userId,
      };

      const receipt = await outsourcingReceiptService.createOutsourcingReceipt(receiptData);

      reply.status(201).send(receipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update outsourcing receipt
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateOutsourcingReceiptData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const receipt = await outsourcingReceiptService.getOutsourcingReceiptById(id);

      if (!receipt) {
        reply.status(404).send({ error: 'Outsourcing receipt not found' });
        return;
      }

      // Verify receipt belongs to current tenant
      if (receipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedReceipt = await outsourcingReceiptService.updateOutsourcingReceipt(id, updateData);

      reply.send(updatedReceipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Approve outsourcing receipt
  fastify.patch('/:id/approve', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const receipt = await outsourcingReceiptService.getOutsourcingReceiptById(id);

      if (!receipt) {
        reply.status(404).send({ error: 'Outsourcing receipt not found' });
        return;
      }

      // Verify receipt belongs to current tenant
      if (receipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const approvedReceipt = await outsourcingReceiptService.approveOutsourcingReceipt(id);

      reply.send(approvedReceipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Reject outsourcing receipt
  fastify.patch('/:id/reject', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const receipt = await outsourcingReceiptService.getOutsourcingReceiptById(id);

      if (!receipt) {
        reply.status(404).send({ error: 'Outsourcing receipt not found' });
        return;
      }

      // Verify receipt belongs to current tenant
      if (receipt.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const rejectedReceipt = await outsourcingReceiptService.rejectOutsourcingReceipt(id);

      reply.send(rejectedReceipt);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const outsourcingSettlementRoutes = async (fastify: FastifyInstance) => {
  // Get all outsourcing settlements for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const settlements = await outsourcingSettlementService.getOutsourcingSettlementsByTenant(tenantId, status as any);

      reply.send(settlements);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing settlements by partner
  fastify.get('/partner/:partnerId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { partnerId: string } }>, reply: FastifyReply) => {
    try {
      const { partnerId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify partner belongs to current tenant
      const partnerSettlements = await outsourcingSettlementService.getOutsourcingSettlementsByPartner(partnerId);
      if (partnerSettlements.length > 0) {
        const firstSettlement = partnerSettlements[0];
        if (firstSettlement.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const settlements = await outsourcingSettlementService.getOutsourcingSettlementsByPartner(partnerId);

      reply.send(settlements);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get outsourcing settlement by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const settlement = await outsourcingSettlementService.getOutsourcingSettlementById(id);

      if (!settlement) {
        reply.status(404).send({ error: 'Outsourcing settlement not found' });
        return;
      }

      // Verify settlement belongs to current tenant
      if (settlement.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(settlement);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create outsourcing settlement
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateOutsourcingSettlementData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId and processedBy (current user) to the request body
      const settlementData = {
        ...request.body,
        tenantId,
        processedBy: (request as any).user.userId,
      };

      const settlement = await outsourcingSettlementService.createOutsourcingSettlement(settlementData);

      reply.status(201).send(settlement);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update outsourcing settlement
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateOutsourcingSettlementData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const settlement = await outsourcingSettlementService.getOutsourcingSettlementById(id);

      if (!settlement) {
        reply.status(404).send({ error: 'Outsourcing settlement not found' });
        return;
      }

      // Verify settlement belongs to current tenant
      if (settlement.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedSettlement = await outsourcingSettlementService.updateOutsourcingSettlement(id, updateData);

      reply.send(updatedSettlement);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Approve outsourcing settlement
  fastify.patch('/:id/approve', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const settlement = await outsourcingSettlementService.getOutsourcingSettlementById(id);

      if (!settlement) {
        reply.status(404).send({ error: 'Outsourcing settlement not found' });
        return;
      }

      // Verify settlement belongs to current tenant
      if (settlement.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const approvedSettlement = await outsourcingSettlementService.approveOutsourcingSettlement(id);

      reply.send(approvedSettlement);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Mark outsourcing settlement as paid
  fastify.patch('/:id/pay', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const settlement = await outsourcingSettlementService.getOutsourcingSettlementById(id);

      if (!settlement) {
        reply.status(404).send({ error: 'Outsourcing settlement not found' });
        return;
      }

      // Verify settlement belongs to current tenant
      if (settlement.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const paidSettlement = await outsourcingSettlementService.payOutsourcingSettlement(id);

      reply.send(paidSettlement);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Calculate settlement for tasks
  fastify.post('/calculate', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: { taskIds: string[] } }>, reply: FastifyReply) => {
    try {
      const { taskIds } = request.body;

      const calculation = await outsourcingSettlementService.calculateSettlementForTasks(taskIds);

      reply.send(calculation);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};