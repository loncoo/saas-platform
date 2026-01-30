import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
// @ts-ignore
import { PrismaClient as TenantPrismaClient } from '../generated/tenant-client';
import { TenantContext } from '../common/context/tenant.context';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private _tenantClients: Map<string, any> = new Map();

  constructor() {
    super({
      log: ['query', 'info', 'warn', 'error'],
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
    // Disconnect all tenant clients
    for (const client of this._tenantClients.values()) {
        await client.$disconnect();
    }
    this._tenantClients.clear();
  }

  // Use this method to get a tenant-aware client
  get tenantClient() {
    const schemaName = TenantContext.getSchemaName();
    
    if (!schemaName) {
        // Fallback to a default client or throw
        // For now, return a client connected to default (public)
        return this.getOrConnectTenantClient('public');
    }
    
    return this.getOrConnectTenantClient(schemaName);
  }

  private getOrConnectTenantClient(schemaName: string) {
      if (this._tenantClients.has(schemaName)) {
          return this._tenantClients.get(schemaName);
      }

      const dbUrl = process.env.DATABASE_URL;
      // Append schema to URL
      const url = new URL(dbUrl!);
      url.searchParams.set('schema', schemaName);
      
      const client = new TenantPrismaClient({
          datasources: {
              db: {
                  url: url.toString()
              }
          },
          log: ['query', 'info', 'warn', 'error']
      });
      
      this._tenantClients.set(schemaName, client);
      return client;
  }
}
