import { AsyncLocalStorage } from 'async_hooks';

export class TenantContext {
  private static storage = new AsyncLocalStorage<Map<string, any>>();

  static run<R>(callback: () => R): R {
    return this.storage.run(new Map(), callback);
  }

  static setTenantId(tenantId: string) {
    const store = this.storage.getStore();
    if (store) {
      store.set('tenantId', tenantId);
    }
  }

  static getTenantId(): string | undefined {
    return this.storage.getStore()?.get('tenantId');
  }

  static setSchemaName(schemaName: string) {
    const store = this.storage.getStore();
    if (store) {
      store.set('schemaName', schemaName);
    }
  }

  static getSchemaName(): string | undefined {
    return this.storage.getStore()?.get('schemaName');
  }
}
