import { Bot } from "grammy";
import { IMessage } from "../interfaces/Message";

export class MessageHandlerRegistry {
    private bot: Bot;
    private handler: IMessage[];

    constructor(bot: Bot, handler: IMessage[]) {
        this.bot = bot;
        this.handler = handler
    }

    public async registerAll() {
        this.bot.on('message:text', (context) => {
            if (context.message.text.startsWith('/')) {
                return;
            }
            
            const handler = this.handler.find((hand) => hand.step === 1);
            handler?.execute(context);
        })
    }
}