import { Bot } from 'grammy';

import { env } from './config';
import { Server } from './http';
import { TelegramBot, StartBot, SkinNameHandler, MessageHandlerRegistry, HelpBot } from './bot';
import { UserRepository } from './repositories';
import { Database } from './infrastructure';
import { CronjobSteam } from './infrastructure/jobs';
import { PriceHistoryRepository } from './repositories/PriceHistoryRepository';
import { SteamCommunityProvider } from './providers';

export class Application {
  private server: Server;
  private bot: Bot;

  constructor() {
    this.server = new Server();
    this.bot = new Bot(env.TOKEN_BOT);
  }

  private async startBot(): Promise<void> {
    const userRepository = new UserRepository(Database.getInstance());

    const skinNameHandler = new SkinNameHandler(1, userRepository);
    const messageHandlerRegistry = new MessageHandlerRegistry(this.bot, [skinNameHandler]);

    const helpCommand = new HelpBot(this.bot);
    const startCommand = new StartBot(this.bot);
    const telegramBot = new TelegramBot(this.bot, [startCommand, helpCommand]);

    await telegramBot.start();
    await messageHandlerRegistry.registerAll();

    const steamProvider = new SteamCommunityProvider();
    const priceHistoryRepository = new PriceHistoryRepository(Database.getInstance());
    const cronjob = new CronjobSteam(userRepository, steamProvider, priceHistoryRepository);
    cronjob.start();

    this.server.logger.info('Telegram bot started in polling mode');
  }

  public async start(): Promise<void> {
    try {
      await this.server.start();
      await this.startBot();
    } catch (err) {
      console.error(err);
      process.exit(1);
    }
  }
}
