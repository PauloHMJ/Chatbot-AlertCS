import { Bot } from "grammy";
import { IMessage } from "../../interfaces";

export class MessageHandlerRegistry {
    constructor(private readonly bot: Bot, private readonly handler: IMessage[]) { }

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
