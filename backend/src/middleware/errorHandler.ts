import { FastifyReply, FastifyRequest } from 'fastify';

export const errorHandler = async (request: FastifyRequest, reply: FastifyReply) => {
  // Add custom headers for security
  reply.header('X-Content-Type-Options', 'nosniff');
  reply.header('X-Frame-Options', 'DENY');
  reply.header('X-XSS-Protection', '1; mode=block');
};