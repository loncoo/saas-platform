import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { CostCenterService } from '../../services/finance/costCenterService';
import { PayrollService } from '../../services/finance/payrollService';
import { CreateCostCenterData, UpdateCostCenterData } from '../../services/finance/costCenterService';
import { CreatePayrollData, UpdatePayrollData } from '../../services/finance/payrollService';

const costCenterService = new CostCenterService();
const payrollService = new PayrollService();

export const costCenterRoutes = async (fastify: FastifyInstance) => {
  // Get all cost centers for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const costCenters = await costCenterService.getCostCentersByTenant(tenantId, status as any);

      reply.send(costCenters);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get cost center by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const costCenter = await costCenterService.getCostCenterById(id);

      if (!costCenter) {
        reply.status(404).send({ error: 'Cost center not found' });
        return;
      }

      // Verify cost center belongs to current tenant
      if (costCenter.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(costCenter);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create cost center
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateCostCenterData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const costCenterData = {
        ...request.body,
        tenantId,
      };

      const costCenter = await costCenterService.createCostCenter(costCenterData);

      reply.status(201).send(costCenter);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update cost center
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateCostCenterData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const costCenter = await costCenterService.getCostCenterById(id);

      if (!costCenter) {
        reply.status(404).send({ error: 'Cost center not found' });
        return;
      }

      // Verify cost center belongs to current tenant
      if (costCenter.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedCostCenter = await costCenterService.updateCostCenter(id, updateData);

      reply.send(updatedCostCenter);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete cost center (set status to archived)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const costCenter = await costCenterService.getCostCenterById(id);

      if (!costCenter) {
        reply.status(404).send({ error: 'Cost center not found' });
        return;
      }

      // Verify cost center belongs to current tenant
      if (costCenter.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedCostCenter = await costCenterService.deleteCostCenter(id);

      reply.send(deletedCostCenter);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get cost center by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const costCenter = await costCenterService.getCostCenterByCode(code);

      if (!costCenter) {
        reply.status(404).send({ error: 'Cost center not found' });
        return;
      }

      // Verify cost center belongs to current tenant
      if (costCenter.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(costCenter);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update cost center actuals
  fastify.patch('/:id/actuals', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: { actualAmount: number } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const { actualAmount } = request.body;

      const costCenter = await costCenterService.getCostCenterById(id);

      if (!costCenter) {
        reply.status(404).send({ error: 'Cost center not found' });
        return;
      }

      // Verify cost center belongs to current tenant
      if (costCenter.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedCostCenter = await costCenterService.updateCostCenterActuals(id, actualAmount);

      reply.send(updatedCostCenter);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const payrollRoutes = async (fastify: FastifyInstance) => {
  // Get all payrolls for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status, payPeriod } = request.query as { status?: string; payPeriod?: string };

      const payrolls = await payrollService.getPayrollsByTenant(tenantId, status as any, payPeriod);

      reply.send(payrolls);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get payrolls by employee
  fastify.get('/employee/:employeeId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { employeeId: string } }>, reply: FastifyReply) => {
    try {
      const { employeeId } = request.params;
      const { payPeriod } = request.query as { payPeriod?: string };

      const payrolls = await payrollService.getPayrollsByEmployee(employeeId, payPeriod);

      // Verify all payrolls belong to current tenant
      if (payrolls.length > 0) {
        const firstPayroll = payrolls[0];
        if (firstPayroll.tenantId !== (request as any).tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      reply.send(payrolls);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get payroll by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const payroll = await payrollService.getPayrollById(id);

      if (!payroll) {
        reply.status(404).send({ error: 'Payroll not found' });
        return;
      }

      // Verify payroll belongs to current tenant
      if (payroll.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(payroll);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create payroll
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreatePayrollData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId and processedBy (current user) to the request body
      const payrollData = {
        ...request.body,
        tenantId,
        processedBy: (request as any).user.userId,
      };

      const payroll = await payrollService.createPayroll(payrollData);

      reply.status(201).send(payroll);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update payroll
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdatePayrollData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const payroll = await payrollService.getPayrollById(id);

      if (!payroll) {
        reply.status(404).send({ error: 'Payroll not found' });
        return;
      }

      // Verify payroll belongs to current tenant
      if (payroll.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedPayroll = await payrollService.updatePayroll(id, updateData);

      reply.send(updatedPayroll);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Process payroll
  fastify.patch('/:id/process', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const payroll = await payrollService.getPayrollById(id);

      if (!payroll) {
        reply.status(404).send({ error: 'Payroll not found' });
        return;
      }

      // Verify payroll belongs to current tenant
      if (payroll.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const processedPayroll = await payrollService.processPayroll(id);

      reply.send(processedPayroll);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Pay payroll
  fastify.patch('/:id/pay', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: { paymentDate?: Date } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const { paymentDate } = request.body;

      const payroll = await payrollService.getPayrollById(id);

      if (!payroll) {
        reply.status(404).send({ error: 'Payroll not found' });
        return;
      }

      // Verify payroll belongs to current tenant
      if (payroll.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const paidPayroll = await payrollService.payPayroll(id, paymentDate);

      reply.send(paidPayroll);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Generate payroll for employee
  fastify.post('/generate/:employeeId/:payPeriod', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { employeeId: string; payPeriod: string } }>, reply: FastifyReply) => {
    try {
      const { employeeId, payPeriod } = request.params;
      const tenantId = (request as any).tenantId;
      const processedBy = (request as any).user.userId;

      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const payroll = await payrollService.generatePayrollForEmployee(employeeId, payPeriod, tenantId, processedBy);

      reply.status(201).send(payroll);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};