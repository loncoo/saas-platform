import { FastifyReply, FastifyRequest } from 'fastify';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const tenantResolver = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    let tenantId: string | null = null;

    // Priority 1: Trusted Header from APISIX (X-Tenant-ID)
    // APISIX should validate and inject this header
    if (request.headers['x-tenant-id']) {
      tenantId = request.headers['x-tenant-id'] as string;
    }

    // Priority 2: Subdomain (if direct access or not handled by Gateway)
    if (!tenantId && request.headers.host) {
      const host = request.headers.host;
      const subdomain = host.split('.')[0];
      if (subdomain && subdomain !== 'www' && subdomain !== 'api' && subdomain !== 'localhost') {
        const tenant = await prisma.tenant.findUnique({
          where: { subdomain },
          select: { id: true, isActive: true } // Optimization: select only needed fields
        });
        if (tenant && tenant.isActive) {
          tenantId = tenant.id;
        }
      }
    }

    // Priority 3: JWT Token (if present)
    if (!tenantId && request.headers.authorization) {
      try {
        // We assume jwtVerify is available via fastify-jwt decorator
        // Note: verify might throw if invalid, which is fine here (we just ignore)
        const token = request.headers.authorization.replace('Bearer ', '');
        // We need to manually decode if we don't want to enforce auth yet, 
        // but verify is safer.
        // For now, let's skip automatic token extraction here to avoid double verification overhead
        // if the auth middleware runs later.
        // However, if tenant resolution is needed BEFORE auth, we might need to decode.
      } catch (error) {
        // Ignore
      }
    }

    if (tenantId) {
      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
      });
      
      if (tenant && tenant.schemaName) {
        // Attach to request for controllers
        (request as any).tenantId = tenantId;
        (request as any).tenantSchema = tenant.schemaName;

        // CRITICAL: Database Schema Switching
        // In 'Session Mode' pooling, this works fine.
        // In 'Transaction Mode' pooling, this 'SET' only applies to the current physical connection.
        // If Prisma releases the connection back to the pool immediately, the setting is lost.
        // Ideally, we should use a Prisma Client Extension to wrap every query in a transaction
        // that sets the search_path.
        // For now, we retain this for backward compatibility with Session Mode.
        await prisma.$executeRawUnsafe(`SET search_path TO "${tenant.schemaName}", public;`);
      }
    }
  } catch (error) {
    console.error('Tenant resolution error:', error);
    // Don't crash, just proceed without tenant context (public endpoints might work)
  }
};
