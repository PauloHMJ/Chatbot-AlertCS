import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';

describe('Server Integration', () => {
  let server: FastifyInstance;

  beforeAll(async () => {
    server = Fastify({ logger: false });

    await server.register(cors, { origin: '*' });
    await server.register(helmet);
    await server.register(rateLimit, { max: 100, timeWindow: '1 minute' });

    server.get('/health', async () => ({
      status: 'ok',
      timestamp: new Date().toISOString()
    }));

    await server.listen({ port: 0 });
  });

  afterAll(async () => {
    await server.close();
  });

  describe('GET /health', () => {
    it('deve retornar status ok', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe('ok');
    });

    it('deve retornar timestamp', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/health'
      });

      const body = JSON.parse(response.body);
      expect(body.timestamp).toBeDefined();
      expect(new Date(body.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('CORS', () => {
    it('deve aceitar requisições com CORS', async () => {
      const response = await server.inject({
        method: 'OPTIONS',
        url: '/health',
        headers: {
          'Origin': 'http://localhost:3000',
          'Access-Control-Request-Method': 'GET'
        }
      });

      expect(response.statusCode).toBe(204);
    });
  });

  describe('Rate Limit', () => {
    it('deve permitir requisições dentro do limite', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
    });
  });

  describe('Helmet Security Headers', () => {
    it('deve incluir headers de segurança', async () => {
      const response = await server.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });
  });
});
