import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { LocationService } from '../../services/warehouse/locationService';
import { InventoryItemService } from '../../services/warehouse/inventoryItemService';
import { CreateLocationData, UpdateLocationData } from '../../services/warehouse/locationService';
import { CreateInventoryItemData, UpdateInventoryItemData } from '../../services/warehouse/inventoryItemService';

const locationService = new LocationService();
const inventoryItemService = new InventoryItemService();

export const locationRoutes = async (fastify: FastifyInstance) => {
  // Get all locations for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { type, status } = request.query as { type?: string; status?: string };

      const locations = await locationService.getLocationsByTenant(tenantId, type as any, status as any);

      reply.send(locations);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get locations by warehouse
  fastify.get('/warehouse/:warehouseId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { warehouseId: string } }>, reply: FastifyReply) => {
    try {
      const { warehouseId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify warehouse belongs to current tenant
      const warehouse = await locationService.getLocationsByWarehouse(warehouseId);
      if (warehouse.length > 0) {
        // If we have locations, check if the first one belongs to the current tenant
        const firstLocation = warehouse[0];
        if (firstLocation.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      // Get query parameters for filtering
      const { type, status } = request.query as { type?: string; status?: string };

      const locations = await locationService.getLocationsByWarehouse(warehouseId, type as any, status as any);

      reply.send(locations);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get location by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const location = await locationService.getLocationById(id);

      if (!location) {
        reply.status(404).send({ error: 'Location not found' });
        return;
      }

      // Verify location belongs to current tenant
      if (location.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(location);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create location
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateLocationData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const locationData = {
        ...request.body,
        tenantId,
      };

      const location = await locationService.createLocation(locationData);

      reply.status(201).send(location);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update location
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateLocationData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const location = await locationService.getLocationById(id);

      if (!location) {
        reply.status(404).send({ error: 'Location not found' });
        return;
      }

      // Verify location belongs to current tenant
      if (location.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedLocation = await locationService.updateLocation(id, updateData);

      reply.send(updatedLocation);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Delete location (set status to disabled)
  fastify.delete('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const location = await locationService.getLocationById(id);

      if (!location) {
        reply.status(404).send({ error: 'Location not found' });
        return;
      }

      // Verify location belongs to current tenant
      if (location.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const deletedLocation = await locationService.deleteLocation(id);

      reply.send(deletedLocation);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get location by code
  fastify.get('/code/:code', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { code: string } }>, reply: FastifyReply) => {
    try {
      const { code } = request.params;

      const location = await locationService.getLocationByCode(code);

      if (!location) {
        reply.status(404).send({ error: 'Location not found' });
        return;
      }

      // Verify location belongs to current tenant
      if (location.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(location);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};

export const inventoryItemRoutes = async (fastify: FastifyInstance) => {
  // Get all inventory items for current tenant
  fastify.get('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Get query parameters for filtering
      const { status } = request.query as { status?: string };

      const inventoryItems = await inventoryItemService.getInventoryItemsByTenant(tenantId, status as any);

      reply.send(inventoryItems);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get inventory items by product
  fastify.get('/product/:productId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { productId: string } }>, reply: FastifyReply) => {
    try {
      const { productId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify product belongs to current tenant
      const inventoryItems = await inventoryItemService.getInventoryItemsByProduct(productId);
      if (inventoryItems.length > 0) {
        const firstItem = inventoryItems[0];
        if (firstItem.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const items = await inventoryItemService.getInventoryItemsByProduct(productId);

      reply.send(items);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get inventory items by location
  fastify.get('/location/:locationId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { locationId: string } }>, reply: FastifyReply) => {
    try {
      const { locationId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify location belongs to current tenant
      const inventoryItems = await inventoryItemService.getInventoryItemsByLocation(locationId);
      if (inventoryItems.length > 0) {
        const firstItem = inventoryItems[0];
        if (firstItem.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const items = await inventoryItemService.getInventoryItemsByLocation(locationId);

      reply.send(items);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get inventory items by warehouse
  fastify.get('/warehouse/:warehouseId', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { warehouseId: string } }>, reply: FastifyReply) => {
    try {
      const { warehouseId } = request.params;
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Verify warehouse belongs to current tenant
      const inventoryItems = await inventoryItemService.getInventoryItemsByWarehouse(warehouseId);
      if (inventoryItems.length > 0) {
        const firstItem = inventoryItems[0];
        if (firstItem.tenantId !== tenantId) {
          reply.status(403).send({ error: 'Forbidden' });
          return;
        }
      }

      const items = await inventoryItemService.getInventoryItemsByWarehouse(warehouseId);

      reply.send(items);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Get inventory item by ID
  fastify.get('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;

      const inventoryItem = await inventoryItemService.getInventoryItemById(id);

      if (!inventoryItem) {
        reply.status(404).send({ error: 'Inventory item not found' });
        return;
      }

      // Verify inventory item belongs to current tenant
      if (inventoryItem.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      reply.send(inventoryItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Create inventory item
  fastify.post('/', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Body: CreateInventoryItemData }>, reply: FastifyReply) => {
    try {
      const tenantId = (request as any).tenantId;
      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      // Add tenantId to the request body
      const inventoryItemData = {
        ...request.body,
        tenantId,
      };

      const inventoryItem = await inventoryItemService.createInventoryItem(inventoryItemData);

      reply.status(201).send(inventoryItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Update inventory item
  fastify.put('/:id', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: UpdateInventoryItemData }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const updateData = request.body;

      const inventoryItem = await inventoryItemService.getInventoryItemById(id);

      if (!inventoryItem) {
        reply.status(404).send({ error: 'Inventory item not found' });
        return;
      }

      // Verify inventory item belongs to current tenant
      if (inventoryItem.tenantId !== (request as any).tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const updatedInventoryItem = await inventoryItemService.updateInventoryItem(id, updateData);

      reply.send(updatedInventoryItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });

  // Adjust inventory
  fastify.patch('/:id/adjust', { preValidation: [fastify.authenticate] }, async (request: FastifyRequest<{ Params: { id: string }; Body: { adjustment: number; reason: string } }>, reply: FastifyReply) => {
    try {
      const { id } = request.params;
      const { adjustment, reason } = request.body;
      const tenantId = (request as any).tenantId;
      const userId = (request as any).user.userId;

      if (!tenantId) {
        reply.status(400).send({ error: 'Tenant ID not found' });
        return;
      }

      const inventoryItem = await inventoryItemService.getInventoryItemById(id);

      if (!inventoryItem) {
        reply.status(404).send({ error: 'Inventory item not found' });
        return;
      }

      // Verify inventory item belongs to current tenant
      if (inventoryItem.tenantId !== tenantId) {
        reply.status(403).send({ error: 'Forbidden' });
        return;
      }

      const adjustedInventoryItem = await inventoryItemService.adjustInventory(id, adjustment, reason, userId, tenantId);

      reply.send(adjustedInventoryItem);
    } catch (error) {
      request.log.error(error);
      reply.status(500).send({ error: 'Internal server error' });
    }
  });
};