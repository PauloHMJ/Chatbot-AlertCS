import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';

import { env } from '../config';

export class Server {
  private instance: FastifyInstance;

  constructor() {
    this.instance = Fastify({
      logger: {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss Z',
            ignore: 'pid,hostname',
          },
        },
      },
    });
  }

  private async registerPlugins(): Promise<void> {
    await this.instance.register(cors, { origin: env.CORS_ORIGIN });
    await this.instance.register(helmet);
    await this.instance.register(rateLimit, { max: 100, timeWindow: '1 minute' });
  }

  private registerRoutes(): void {
    this.instance.get('/health', async () => ({
      status: 'ok',
      timestamp: new Date().toISOString(),
    }));
  }

  public async start(): Promise<void> {
    await this.registerPlugins();
    this.registerRoutes();
    await this.instance.listen({ port: env.PORT, host: env.HOST });
    this.instance.log.info(`Server running at http://${env.HOST}:${env.PORT}`);
  }

  public get logger() {
    return this.instance.log;
  }
}
