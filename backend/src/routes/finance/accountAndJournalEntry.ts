import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AccountService } from '../../services/finance/accountService';
import { JournalEntryService } from '../../services/finance/journalEntryService';
import { CreateAccountData, UpdateAccountData } from '../../services/finance/accountService';
import { CreateJournalEntryData, UpdateJournalEntryData, CreateJournalEntryLineData, UpdateJournalEntryLineData } from '../../services/finance/journalEntryService';

const accountService = new AccountService();
const journalEntryService = new JournalEntryService();

export const accountRoutes = async (fastify: FastifyInstance) => {
  // Get all accounts for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { accountType } = request.query as { accountType?: string };

      const accounts = await accountService.getAccountsByTenant(tenantId, accountType as any);

      reply.send(accounts);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get chart of accounts for current tenant
  fastify.get('/chart-of-accounts', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const accounts = await accountService.getChartOfAccounts(tenantId);

      reply.send(accounts);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get account by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const account = await accountService.getAccountById(id);

      if (!account) {
        reply.status(404).send({ error: 'Account not found' });
        return;
      }

      // Verify account belongs to current tenant
      if (account.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(account);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create account
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateAccountData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const accountData = {
        ...request.body,
        tenantId,
      };

      const account = await accountService.createAccount(accountData);

      reply.status(201).send(account);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update account
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateAccountData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const account = await accountService.getAccountById(id);

      if (!account) {
        reply.status(404).send({ error: 'Account not found' });
        return;
      }

      // Verify account belongs to current tenant
      if (account.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedAccount = await accountService.updateAccount(id, updateData);

      reply.send(updatedAccount);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete account (set isActive to false)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const account = await accountService.getAccountById(id);

      if (!account) {
        reply.status(404).send({ error: 'Account not found' });
        return;
      }

      // Verify account belongs to current tenant
      if (account.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedAccount = await accountService.deleteAccount(id);

      reply.send(deletedAccount);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get account by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const account = await accountService.getAccountByCode(code);

      if (!account) {
        reply.status(404).send({ error: 'Account not found' });
        return;
      }

      // Verify account belongs to current tenant
      if (account.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(account);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const journalEntryRoutes = async (fastify: FastifyInstance) => {
  // Get all journal entries for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const journalEntries = await journalEntryService.getJournalEntriesByTenant(tenantId, status as any);

      reply.send(journalEntries);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get journal entry by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const journalEntry = await journalEntryService.getJournalEntryById(id);

      if (!journalEntry) {
        reply.status(404).send({ error: 'Journal entry not found' });
        return;
      }

      // Verify journal entry belongs to current tenant
      if (journalEntry.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(journalEntry);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create journal entry
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateJournalEntryData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const journalEntryData = {
        ...request.body,
        tenantId,
      };

      const journalEntry = await journalEntryService.createJournalEntry(journalEntryData);

      reply.status(201).send(journalEntry);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update journal entry
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateJournalEntryData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const journalEntry = await journalEntryService.getJournalEntryById(id);

      if (!journalEntry) {
        reply.status(404).send({ error: 'Journal entry not found' });
        return;
      }

      // Verify journal entry belongs to current tenant
      if (journalEntry.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedJournalEntry = await journalEntryService.updateJournalEntry(id, updateData);

      reply.send(updatedJournalEntry);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Post journal entry
  fastify.patch('/:id/post', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const userId = (request as any).user.userId;

      const journalEntry = await journalEntryService.getJournalEntryById(id);

      if (!journalEntry) {
        reply.status(404).send({ error: 'Journal entry not found' });
        return;
      }

      // Verify journal entry belongs to current tenant
      if (journalEntry.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      // Validate that debits equal credits before posting
      const isBalanced = await journalEntryService.validateJournalEntryBalances(id);
      if (!isBalanced) {
        reply.status(400).send({ error: 'Journal entry is not balanced (debits must equal credits)' });
        return;
      }

      const postedJournalEntry = await journalEntryService.postJournalEntry(id, userId);

      reply.send(postedJournalEntry);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const journalEntryLineRoutes = async (fastify: FastifyInstance) => {
  // Get journal entry line by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const journalEntryLine = await journalEntryService.getJournalEntryLineById(id);

      if (!journalEntryLine) {
        reply.status(404).send({ error: 'Journal entry line not found' });
        return;
      }

      // Verify journal entry line belongs to current tenant
      const journalEntry = await journalEntryService.getJournalEntryById(journalEntryLine.journalEntryId);
      if (!journalEntry || journalEntry.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(journalEntryLine);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create journal entry line
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateJournalEntryLineData }>, reply: FastifyReply) => {
    try {
      // We need to get the tenant ID from the journal entry
      const journalEntryId = request.body.journalEntryId;
      const journalEntry = await journalEntryService.getJournalEntryById(journalEntryId);
      
      if (!journalEntry) {
        reply.status(404).send({ error: 'Journal entry not found' });
        return;
      }

      // Verify journal entry belongs to current tenant
      if (journalEntry.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const journalEntryLineData = request.body;
      const journalEntryLine = await journalEntryService.createJournalEntryLine(journalEntryLineData);

      reply.status(201).send(journalEntryLine);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update journal entry line
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateJournalEntryLineData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const journalEntryLine = await journalEntryService.getJournalEntryLineById(id);

      if (!journalEntryLine) {
        reply.status(404).send({ error: 'Journal entry line not found' });
        return;
      }

      // Verify journal entry line belongs to current tenant
      const journalEntry = await journalEntryService.getJournalEntryById(journalEntryLine.journalEntryId);
      if (!journalEntry || journalEntry.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedJournalEntryLine = await journalEntryService.updateJournalEntryLine(id, updateData);

      reply.send(updatedJournalEntryLine);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete journal entry line
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const journalEntryLine = await journalEntryService.getJournalEntryLineById(id);

      if (!journalEntryLine) {
        reply.status(404).send({ error: 'Journal entry line not found' });
        return;
      }

      // Verify journal entry line belongs to current tenant
      const journalEntry = await journalEntryService.getJournalEntryById(journalEntryLine.journalEntryId);
      if (!journalEntry || journalEntry.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedJournalEntryLine = await journalEntryService.deleteJournalEntryLine(id);

      reply.send(deletedJournalEntryLine);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};