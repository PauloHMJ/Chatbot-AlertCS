import { Context } from "grammy";
import { IMessage, IUserRepository } from "../../interfaces";
import { ProviderError } from "../../shared/errors/Error";

export class SkinNameHandler implements IMessage {
    step: number;
    private userRepository: IUserRepository;

    constructor(step: number, userRepository: IUserRepository) {
        this.step = step;
        this.userRepository = userRepository;
    }

    public async execute(context: Context): Promise<void> {
        try {
            await this.userRepository.createUser({
                first_name: context.from?.first_name || '',
                username: context.from?.username || '',
                step: this.step.toString(),
                idTelegram: context.from?.id.toString() || '',
                skin: context.message?.text || ''
            })

            const skinName = context.message?.text;

            await context.reply(`A skin ${skinName} vai ser monitorada, assim que houver alguma atualização você será notificado(a)!`);
        } catch (error) {
            if (error instanceof ProviderError) {
                await context.reply(error.message)
            } else {
                await context.reply('Não está sendo possível prosseguir, aguarde alguns minutos e tente novamente!')
            }
        }
    }
}
