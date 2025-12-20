import { Context } from "grammy";
import { IMessage, IUserRepository } from "../../interfaces";
import { ProviderError } from "../../shared/errors/Error";
import { UserStep, validateThreshold } from "../../shared";

export class DecreaseThresholdHandler implements IMessage {
    public readonly step: number;

    constructor(step: number, private readonly userRepository: IUserRepository) {
        this.step = step;
    }

    public async execute(context: Context): Promise<void> {
        try {
            const idTelegram = context.from?.id.toString() || '';
            const input = context.message?.text?.trim() || '';

            const validation = validateThreshold(input, 'decrease');
            if (!validation.isValid) {
                await context.reply(validation.errorMessage!);
                return;
            }

            await this.userRepository.updateUserThreshold(idTelegram, 'decreaseThreshold', validation.value!.toString());
            await this.userRepository.updateUserStep(idTelegram, UserStep.INCREASE_THRESHOLD);

            await context.reply(
                `Alerta de queda definido para -${validation.value}%!\n\n` +
                `Agora, se quiser, envie a % de aumento para venda (ex: 15 para +15%).\n` +
                `Ou envie /skip para pular esta etapa.`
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
