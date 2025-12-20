import { Context } from "grammy";
import { IMessage, IUserRepository } from "../../interfaces";
import { ProviderError } from "../../shared/errors/Error";
import { UserStep, validateThreshold } from "../../shared";

export class IncreaseThresholdHandler implements IMessage {
    public readonly step: number;

    constructor(step: number, private readonly userRepository: IUserRepository) {
        this.step = step;
    }

    public async execute(context: Context): Promise<void> {
        try {
            const idTelegram = context.from?.id.toString() || '';
            const input = context.message?.text?.trim() || '';

            const validation = validateThreshold(input, 'increase');
            if (!validation.isValid) {
                await context.reply(validation.errorMessage!);
                return;
            }

            await this.userRepository.updateUserThreshold(idTelegram, 'increaseThreshold', validation.value!.toString());
            await this.userRepository.updateUserStep(idTelegram, UserStep.DONE);

            const user = await this.userRepository.getUserByTelegramId(idTelegram);

            await context.reply(
                `Configuração completa!\n\n` +
                `*Resumo:*\n` +
                `Skin: ${user?.skin}\n` +
                `Alerta de queda: -${user?.decreaseThreshold}%\n` +
                `Alerta de aumento: +${validation.value}%\n\n` +
                `Você será notificado quando o preço atingir esses limites!`,
                { parse_mode: 'Markdown' }
            );
        } catch (error) {
            if (error instanceof ProviderError) {
                await context.reply(error.message);
            } else {
                await context.reply('Não foi possível salvar a configuração. Tente novamente!');
            }
        }
    }
}
