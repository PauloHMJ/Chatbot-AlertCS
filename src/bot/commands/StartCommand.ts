import { Bot } from 'grammy'
import { startMessage } from "../../shared/constants/botMessages";
import { Command } from '../../interfaces';


export class StartBot implements Command {
    constructor(private readonly bot: Bot) { }
    public name = 'start';


    public async execute() {
        this.bot.command(this.name, async (context) => context.reply(
            startMessage
        ))
    }
}
