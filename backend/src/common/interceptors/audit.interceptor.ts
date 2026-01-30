import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;
    const url = request.url;

    // Only audit mutating methods
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(async (data) => {
        try {
          const user = request.user; // Assumes AuthGuard has populated this
          const tenantClient = this.prisma.tenantClient;
          
          let action = 'UNKNOWN';
          if (method === 'POST') action = 'CREATE';
          if (method === 'PUT' || method === 'PATCH') action = 'UPDATE';
          if (method === 'DELETE') action = 'DELETE';

          // Simple heuristic to guess module from URL
          // e.g. /api/tenant/work-orders -> WORK_ORDER
          const parts = url.split('/');
          const module = parts.length > 3 ? parts[3].toUpperCase().replace('-', '_') : 'GENERAL';

          await tenantClient.auditLog.create({
            data: {
              action,
              module,
              resourceId: data?.id || null, // Try to get ID from response
              details: JSON.stringify({ 
                method, 
                url, 
                body: request.body, 
                // Don't log full response to save space, maybe just status
              }),
              userId: user?.sub || null, // Keycloak user ID
              username: user?.preferred_username || user?.email || 'system',
              ipAddress: request.ip,
              userAgent: request.headers['user-agent'],
            }
          });
        } catch (error) {
          console.error('Failed to create audit log', error);
          // Don't fail the request if audit logging fails
        }
      }),
    );
  }
}