import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { config } from 'dotenv';
import { StartBot } from './bot/commands/StartCommand';
import { Bot } from 'grammy';
import { TelegramBot } from './bot/TelegramBot';
import { MessageHandlerRegistry } from './bot/registry/MessageHandlerRegistry';
import { SkinNameHandler } from './bot/handlers/SkinNameHandler';
import { UserRepository } from './bot/repository/UserRepository';

config();

const PORT = Number(process.env.PORT) || 3333;
const HOST = process.env.HOST || '0.0.0.0';

const tokenBotTelegram = process.env.TOKEN_BOT!;
const bot = new Bot(tokenBotTelegram)

async function bootstrap() {
  const app = Fastify({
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

  await app.register(cors, {
    origin: process.env.CORS_ORIGIN || '*',
  });

  await app.register(helmet);

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  try {
    await app.listen({ port: PORT, host: HOST });
    app.log.info(`Server running at http://${HOST}:${PORT}`);

    // Inicia o bot em polling (para desenvolvimento local)
    const userRepository = new UserRepository();

    const skinNamehandler = new SkinNameHandler(1, userRepository);
    const messageHandlerRegistry = new MessageHandlerRegistry(bot, [skinNamehandler]);
    const startCommand = new StartBot(bot);
    const telegramBot = new TelegramBot(bot, [startCommand]);
    await telegramBot.start();
    await messageHandlerRegistry.registerAll();

    app.log.info('Telegram bot started in polling mode');


  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

bootstrap();
