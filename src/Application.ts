import { Bot } from 'grammy';

import { env } from './config';
import { Server } from './http';
import {
  TelegramBot,
  StartBot,
  SkinNameHandler,
  MessageHandlerRegistry,
  HelpBot,
  DecreaseThresholdHandler,
  IncreaseThresholdHandler,
  SkipCommand
} from './bot';
import { Container } from './container';

export class Application {
  private server: Server;
  private bot: Bot;
  private container: Container;

  constructor() {
    this.server = new Server();
    this.bot = new Bot(env.TOKEN_BOT);
    this.container = new Container(this.bot);
  }

  private async startBot(): Promise<void> {
    const userRepository = this.container.getUserRepository();

    const skinNameHandler = new SkinNameHandler(1, userRepository);
    const decreaseThresholdHandler = new DecreaseThresholdHandler(2, userRepository);
    const increaseThresholdHandler = new IncreaseThresholdHandler(3, userRepository);

    const messageHandlerRegistry = new MessageHandlerRegistry(
      this.bot,
      [skinNameHandler, decreaseThresholdHandler, increaseThresholdHandler],
      userRepository
    );

    const startCommand = new StartBot(this.bot);
    const helpCommand = new HelpBot(this.bot);
    const skipCommand = new SkipCommand(this.bot, userRepository);

    const telegramBot = new TelegramBot(this.bot, [startCommand, helpCommand, skipCommand]);

    await telegramBot.start();
    await messageHandlerRegistry.registerAll();

    const cronjob = this.container.createCronjobSteam();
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
