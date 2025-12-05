import { Bot } from 'grammy'
import { startMessage } from "../../shared/constants/botMessages";
import { Command } from '../interfaces/Command';


export class StartBot implements Command {
    public name = 'start';
    private bot!: Bot;

    constructor(bot: Bot) {
        this.bot = bot;
    }

    public async execute() {
        this.bot.command(this.name, async (context) => context.reply(
            startMessage
        ))
    }
}