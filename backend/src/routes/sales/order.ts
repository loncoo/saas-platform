import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { OrderService } from '../../services/sales/orderService';
import { CreateOrderData, UpdateOrderData, CreateOrderItemData, UpdateOrderItemData, CreatePaymentData, UpdatePaymentData } from '../../services/sales/orderService';

const orderService = new OrderService();

export const orderRoutes = async (fastify: FastifyInstance) => {
  // Get all orders for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const orders = await orderService.getOrdersByTenant(tenantId, status as any);

      reply.send(orders);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get order by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const order = await orderService.getOrderById(id);

      if (!order) {
        reply.status(404).send({ error: 'Order not found' });
        return;
      }

      // Verify order belongs to current tenant
      if (order.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(order);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create order
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateOrderData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const orderData = {
        ...request.body,
        tenantId,
      };

      const order = await orderService.createOrder(orderData);

      reply.status(201).send(order);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update order
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateOrderData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const order = await orderService.getOrderById(id);

      if (!order) {
        reply.status(404).send({ error: 'Order not found' });
        return;
      }

      // Verify order belongs to current tenant
      if (order.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedOrder = await orderService.updateOrder(id, updateData);

      reply.send(updatedOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete order (set status to cancelled)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const order = await orderService.getOrderById(id);

      if (!order) {
        reply.status(404).send({ error: 'Order not found' });
        return;
      }

      // Verify order belongs to current tenant
      if (order.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedOrder = await orderService.deleteOrder(id);

      reply.send(deletedOrder);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const orderItemRoutes = async (fastify: FastifyInstance) => {
  // Get order item by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const orderItem = await orderService.getOrderItemById(id);

      if (!orderItem) {
        reply.status(404).send({ error: 'Order item not found' });
        return;
      }

      // Verify order item belongs to current tenant
      const order = await orderService.getOrderById(orderItem.orderId);
      if (!order || order.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(orderItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create order item
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateOrderItemData }>, reply: FastifyReply) => {
    try {
      // We need to get the tenant ID from the order
      const orderId = request.body.orderId;
      const order = await orderService.getOrderById(orderId);
      
      if (!order) {
        reply.status(404).send({ error: 'Order not found' });
        return;
      }

      // Verify order belongs to current tenant
      if (order.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const orderItemData = request.body;
      const orderItem = await orderService.createOrderItem(orderItemData);

      reply.status(201).send(orderItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update order item
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateOrderItemData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const orderItem = await orderService.getOrderItemById(id);

      if (!orderItem) {
        reply.status(404).send({ error: 'Order item not found' });
        return;
      }

      // Verify order item belongs to current tenant
      const order = await orderService.getOrderById(orderItem.orderId);
      if (!order || order.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedOrderItem = await orderService.updateOrderItem(id, updateData);

      reply.send(updatedOrderItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete order item
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const orderItem = await orderService.getOrderItemById(id);

      if (!orderItem) {
        reply.status(404).send({ error: 'Order item not found' });
        return;
      }

      // Verify order item belongs to current tenant
      const order = await orderService.getOrderById(orderItem.orderId);
      if (!order || order.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedOrderItem = await orderService.deleteOrderItem(id);

      reply.send(deletedOrderItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const paymentRoutes = async (fastify: FastifyInstance) => {
  // Get payments by order
  fastify.get('/order/:orderId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { orderId: string } }>, reply: FastifyReply) => {
    try {
      const { orderId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify order belongs to current tenant
      const order = await orderService.getOrderById(orderId);
      if (!order || order.tenantId !== tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const payments = await orderService.getPaymentsByOrder(orderId);

      reply.send(payments);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get payment by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const payment = await orderService.getPaymentById(id);

      if (!payment) {
        reply.status(404).send({ error: 'Payment not found' });
        return;
      }

      // Verify payment belongs to current tenant
      if (payment.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(payment);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create payment
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreatePaymentData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const paymentData = {
        ...request.body,
        tenantId,
      };

      const payment = await orderService.createPayment(paymentData);

      reply.status(201).send(payment);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update payment
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdatePaymentData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const payment = await orderService.getPaymentById(id);

      if (!payment) {
        reply.status(404).send({ error: 'Payment not found' });
        return;
      }

      // Verify payment belongs to current tenant
      if (payment.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedPayment = await orderService.updatePayment(id, updateData);

      reply.send(updatedPayment);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};