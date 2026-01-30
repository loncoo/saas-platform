import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { QuoteService } from '../../services/sales/quoteService';
import { CreateQuoteData, UpdateQuoteData, CreateQuoteItemData, UpdateQuoteItemData } from '../../services/sales/quoteService';

const quoteService = new QuoteService();

export const quoteRoutes = async (fastify: FastifyInstance) => {
  // Get all quotes for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const quotes = await quoteService.getQuotesByTenant(tenantId, status as any);

      reply.send(quotes);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get quote by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const quote = await quoteService.getQuoteById(id);

      if (!quote) {
        reply.status(404).send({ error: 'Quote not found' });
        return;
      }

      // Verify quote belongs to current tenant
      if (quote.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(quote);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create quote
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateQuoteData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const quoteData = {
        ...request.body,
        tenantId,
      };

      const quote = await quoteService.createQuote(quoteData);

      reply.status(201).send(quote);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update quote
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateQuoteData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const quote = await quoteService.getQuoteById(id);

      if (!quote) {
        reply.status(404).send({ error: 'Quote not found' });
        return;
      }

      // Verify quote belongs to current tenant
      if (quote.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedQuote = await quoteService.updateQuote(id, updateData);

      reply.send(updatedQuote);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete quote (set status to declined)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const quote = await quoteService.getQuoteById(id);

      if (!quote) {
        reply.status(404).send({ error: 'Quote not found' });
        return;
      }

      // Verify quote belongs to current tenant
      if (quote.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedQuote = await quoteService.deleteQuote(id);

      reply.send(deletedQuote);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const quoteItemRoutes = async (fastify: FastifyInstance) => {
  // Get quote item by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const quoteItem = await quoteService.getQuoteItemById(id);

      if (!quoteItem) {
        reply.status(404).send({ error: 'Quote item not found' });
        return;
      }

      // Verify quote item belongs to current tenant
      const quote = await quoteService.getQuoteById(quoteItem.quoteId);
      if (!quote || quote.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(quoteItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create quote item
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateQuoteItemData }>, reply: FastifyReply) => {
    try {
      // We need to get the tenant ID from the quote
      const quoteId = request.body.quoteId;
      const quote = await quoteService.getQuoteById(quoteId);
      
      if (!quote) {
        reply.status(404).send({ error: 'Quote not found' });
        return;
      }

      // Verify quote belongs to current tenant
      if (quote.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const quoteItemData = request.body;
      const quoteItem = await quoteService.createQuoteItem(quoteItemData);

      reply.status(201).send(quoteItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update quote item
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateQuoteItemData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const quoteItem = await quoteService.getQuoteItemById(id);

      if (!quoteItem) {
        reply.status(404).send({ error: 'Quote item not found' });
        return;
      }

      // Verify quote item belongs to current tenant
      const quote = await quoteService.getQuoteById(quoteItem.quoteId);
      if (!quote || quote.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedQuoteItem = await quoteService.updateQuoteItem(id, updateData);

      reply.send(updatedQuoteItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete quote item
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const quoteItem = await quoteService.getQuoteItemById(id);

      if (!quoteItem) {
        reply.status(404).send({ error: 'Quote item not found' });
        return;
      }

      // Verify quote item belongs to current tenant
      const quote = await quoteService.getQuoteById(quoteItem.quoteId);
      if (!quote || quote.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedQuoteItem = await quoteService.deleteQuoteItem(id);

      reply.send(deletedQuoteItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};