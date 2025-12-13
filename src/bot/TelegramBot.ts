import { Bot } from "grammy";
import { Command } from "../interfaces";

export class TelegramBot {
    constructor(private readonly bot: Bot, private readonly command: Command[]) { }

    private registerAll() {
        this.command.forEach((commands) => commands.execute());
    }

    public async start() {
        this.registerAll();
        this.bot.start();
    }
}
