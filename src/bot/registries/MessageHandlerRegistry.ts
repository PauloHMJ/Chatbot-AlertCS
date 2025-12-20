import { Bot } from "grammy";
import { IMessage, IUserRepository } from "../../interfaces";

export class MessageHandlerRegistry {
    constructor(
        private readonly bot: Bot,
        private readonly handlers: IMessage[],
        private readonly userRepository: IUserRepository
    ) {}

    public async registerAll(): Promise<void> {
        this.bot.on('message:text', async (context) => {
            if (context.message.text.startsWith('/')) {
                return;
            }

            const idTelegram = context.from?.id.toString() || '';
            const user = await this.userRepository.getUserByTelegramId(idTelegram);

            const currentStep = user?.step ? parseInt(user.step) : 1;

            const handler = this.handlers.find((h) => h.step === currentStep);
            if (handler) {
                await handler.execute(context);
            }
        });
    }
}
