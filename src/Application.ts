import { Bot } from "grammy";

import { Container } from "./container/Container";

import { TelegramBot } from "./bot/TelegramBot";

import { StartBot } from "./bot/commands/StartCommand";
import { HelpBot } from "./bot/commands/HelpCommand";
import { SkipCommand } from "./bot/commands/SkipCommand";

import { MessageHandlerRegistry } from "./bot/registries/MessageHandlerRegistry";

import { SkinNameHandler } from "./bot/handlers/SkinNameHandler";
import { DecreaseThresholdHandler } from "./bot/handlers/DecreaseThresholdHandler";
import { IncreaseThresholdHandler } from "./bot/handlers/IncreaseThresholdHandler";

export class Application {

    private readonly bot: Bot;
    private readonly container: Container;

    constructor() {

        this.bot =
            new Bot(
                process.env.TOKEN_BOT || ""
            );

        this.container =
            new Container(
                this.bot
            );
    }

    public async start(): Promise<void> {

        await this.startBot();
    }

    private async startBot(): Promise<void> {

        const userRepository =
            this.container.getUserRepository();

        const alertRepository =
            this.container.getAlertRepository();

        const skinNameHandler =
            new SkinNameHandler(
                1,
                userRepository,
                alertRepository
            );

        const decreaseThresholdHandler =
            new DecreaseThresholdHandler(
                2,
                userRepository,
                alertRepository
            );

        const increaseThresholdHandler =
            new IncreaseThresholdHandler(
                3,
                userRepository,
                alertRepository
            );

        const messageHandlerRegistry =
            new MessageHandlerRegistry(
                this.bot,
                [
                    skinNameHandler,
                    decreaseThresholdHandler,
                    increaseThresholdHandler
                ],
                userRepository
            );

        await messageHandlerRegistry.registerAll();

        const startCommand =
            new StartBot(
                this.bot
            );

        const helpCommand =
            new HelpBot(
                this.bot
            );

        const skipCommand =
            new SkipCommand(
              this.bot,
              userRepository,
              alertRepository
            );

        const telegramBot =
            new TelegramBot(
                this.bot,
                [
                    startCommand,
                    helpCommand,
                    skipCommand
                ]
            );

        await telegramBot.start();

        const cronjob =
            this.container.createCronjobSteam();

        cronjob.start();

        console.log(
            "[Application] Telegram bot started"
        );
    }
}