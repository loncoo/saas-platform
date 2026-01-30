import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContext {
  tenantId?: string;
  userId?: string;
  traceId?: string;
}

export const requestContext = new AsyncLocalStorage<RequestContext>();

export const getTenantId = (): string | undefined => {
  return requestContext.getStore()?.tenantId;
};

export const getTraceId = (): string | undefined => {
  return requestContext.getStore()?.traceId;
};
