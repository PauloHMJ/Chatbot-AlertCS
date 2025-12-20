import { Context } from "grammy";
import { IMessage, IUserRepository } from "../../interfaces";
import { ProviderError } from "../../shared/errors/Error";
import { UserStep, validateSkinName } from "../../shared";

export class SkinNameHandler implements IMessage {
    public readonly step: number;

    constructor(step: number, private readonly userRepository: IUserRepository) {
        this.step = step
    }

    public async execute(context: Context): Promise<void> {
        try {
            const skinName = context.message?.text?.trim() || '';
            const idTelegram = context.from?.id.toString() || '';

            const validation = validateSkinName(skinName);
            if (!validation.isValid) {
                await context.reply(validation.errorMessage!);
                return;
            }

            const existingAlert = await this.userRepository.obtainUserInformation(idTelegram, skinName);
            if (existingAlert.length > 0) {
                await context.reply(
                    `Você já está monitorando a skin *${skinName}*.\n\n` +
                    `Escolha outra skin para monitorar.`,
                    { parse_mode: 'Markdown' }
                );
                return;
            }

            await this.userRepository.createUser({
                first_name: context.from?.first_name || '',
                username: context.from?.username || '',
                step: UserStep.DECREASE_THRESHOLD,
                idTelegram,
                skin: skinName
            });

            await context.reply(
                `Skin *${skinName}* registrada!\n\n` +
                `Agora, envie a porcentagem de queda para alerta.\n` +
                `Exemplo: envie 10 para ser alertado quando o preço cair -10%`,
                { parse_mode: 'Markdown' }
            );
        } catch (error) {
            if (error instanceof ProviderError) {
                await context.reply(error.message);
            } else {
                await context.reply('Não foi possível prosseguir. Aguarde alguns minutos e tente novamente!');
            }
        }
    }
}
