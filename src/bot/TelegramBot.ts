import { Bot } from "grammy";
import { Command } from "./interfaces/Command";

export class TelegramBot {
    private bot: Bot;
    private command: Command[];

    constructor(bot: Bot, command: Command[]) {
        this.bot = bot;
        this.command = command;
    }

    private registerAll() {
        this.command.forEach((commands) => commands.execute());
    }

    public async start() {
        this.registerAll();
        this.bot.start();
    }
}







