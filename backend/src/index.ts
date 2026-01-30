import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Create Fastify instance
const fastify = Fastify({
  logger: true,
});

// Register plugins
fastify.register(cors, {
  origin: '*',
});

fastify.register(helmet, {
  contentSecurityPolicy: false,
});

// Configure JWT
fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'your-secret-key',
  sign: {
    expiresIn: '24h',
  },
});

// Authentication hook
fastify.decorate('authenticate', async (request: any, reply: any) => {
  try {
    await request.jwtVerify();
  } catch (error) {
    reply.status(401).send({ error: 'Unauthorized' });
  }
});

// Define health check route
fastify.get('/health', async (request: any, reply: any) => {
  reply.send({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
const start = async () => {
  try {
    await fastify.listen({ port: 3003, host: '0.0.0.0' });
    console.log('Server listening on port 3003');
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
};

start();

export { fastify };
