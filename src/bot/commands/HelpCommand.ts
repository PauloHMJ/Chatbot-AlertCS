import { Bot } from "grammy";
import { Command } from "../../interfaces";
import { helpMessage } from "../../shared";

export class HelpBot implements Command {
    constructor(private readonly bot: Bot) { }
    public name = 'help';

    public async execute() {
        this.bot.command(this.name, async (context) => context.reply(helpMessage))
    }
}
