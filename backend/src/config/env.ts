import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Configuration object
export const config = {
  // Application
  PORT: parseInt(process.env.PORT || '3000'),
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_NAME: process.env.APP_NAME || 'SaaS Platform',
  JWT_SECRET: process.env.JWT_SECRET || 'your_default_secret_key',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',

  // Database
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://saas_user:saas_password@localhost:5432/saas_platform',
  
  // Redis
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // API Gateway
  API_GATEWAY_URL: process.env.API_GATEWAY_URL || 'http://localhost:8000',
  
  // Multi-tenancy
  TENANT_ISOLATION_LEVEL: process.env.TENANT_ISOLATION_LEVEL || 'schema', // schema, database, or row
  
  // Security
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3001'],
  
  // Logging
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  
  // External services
  PAYMENT_SERVICE_URL: process.env.PAYMENT_SERVICE_URL,
  EMAIL_SERVICE_URL: process.env.EMAIL_SERVICE_URL,
};