import { getTraceId, getTenantId } from './context';

const formatLog = (level: string, message: string, meta?: any) => {
  return JSON.stringify({
    level,
    message,
    ...meta,
    tenantId: getTenantId(),
    traceId: getTraceId(),
    timestamp: new Date().toISOString(),
    service: 'saas-backend'
  });
};

export const logger = {
  info: (message: string, meta?: any) => {
    console.log(formatLog('info', message, meta));
  },
  error: (message: string, error?: any) => {
    const errorMeta = error instanceof Error ? { 
      stack: error.stack, 
      errorMessage: error.message 
    } : { error };
    console.error(formatLog('error', message, { ...meta, ...errorMeta }));
  },
  warn: (message: string, meta?: any) => {
    console.warn(formatLog('warn', message, meta));
  },
  debug: (message: string, meta?: any) => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(formatLog('debug', message, meta));
    }
  }
};
