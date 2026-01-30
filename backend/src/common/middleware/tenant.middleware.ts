import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantContext } from '../context/tenant.context';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // 1. Try to get tenant from header
    const tenantId = req.headers['x-tenant-id'] as string;
    
    // 2. Or from subdomain (simplified logic)
    // const host = req.headers.host;
    // const subdomain = host?.split('.')[0];

    if (!tenantId) {
      // For public routes (like login/register), we might not need a tenant context
      // But for protected routes, guards will enforce it.
      // Here we just initialize the context.
      TenantContext.run(() => next());
      return;
    }

    TenantContext.run(() => {
      TenantContext.setTenantId(tenantId);
      // In a real scenario, we would look up the schema name from Redis/Cache based on tenantId
      // For now, we assume schema name follows a pattern or is passed (insecure, just for dev)
      // Convention: tenant_ + tenantId (UUID or Code)
      // Safety check: ensure tenantId only contains safe characters
      const safeTenantId = tenantId.replace(/[^a-zA-Z0-9_]/g, '');
      TenantContext.setSchemaName(`tenant_${safeTenantId}`);
      next();
    });
  }
}
