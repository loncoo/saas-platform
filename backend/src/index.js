const Fastify = require('fastify');
const cors = require('@fastify/cors');
const helmet = require('@fastify/helmet');
const jwt = require('@fastify/jwt');
const dotenv = require('dotenv');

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
fastify.decorate('authenticate', async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch (error) {
    reply.status(401).send({ error: 'Unauthorized' });
  }
});

// Define health check route
fastify.get('/health', async (request, reply) => {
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

module.exports = { fastify };
