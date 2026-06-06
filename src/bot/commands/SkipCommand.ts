import { Bot } from 'grammy';

import {
    Command,
    IUserRepository
} from '../../interfaces';

import { AlertRepository } from '../../repositories/AlertRepository';

import {
    UserStep
} from '../../shared';

export class SkipCommand implements Command {

    public name = 'skip';

    constructor(
        private readonly bot: Bot,
        private readonly userRepository: IUserRepository,
        private readonly alertRepository: AlertRepository
    ) {}

    public async execute(): Promise<void> {

        this.bot.command(
            this.name,
            async (context) => {

                const idTelegram =
                    context.from?.id.toString() || '';

                const user =
                    await this.userRepository.getUserByTelegramId(
                        idTelegram
                    );

                if (!user) {

                    await context.reply(
                        'Você ainda não iniciou a configuração. Envie /start para começar.'
                    );

                    return;
                }

                const alerts =
                    await this.alertRepository.getAlertsByTelegramId(
                        idTelegram
                    );

                const lastAlert =
                    alerts[alerts.length - 1];

                if (!lastAlert) {

                    await context.reply(
                        'Nenhum alerta encontrado.'
                    );

                    return;
                }

                const isNotInIncreaseStep =
                    user.step !== UserStep.INCREASE_THRESHOLD;

                if (isNotInIncreaseStep) {

                    await context.reply(
                        'O comando /skip só pode ser usado na etapa de definição de aumento.'
                    );

                    return;
                }

                await this.userRepository.updateUserStep(
                    idTelegram,
                    UserStep.DONE
                );

                await context.reply(
                    `✅ Configuração completa!\n\n` +
                    `🎯 Skin: ${lastAlert.skinName}\n` +
                    `📉 Alerta de queda: -${lastAlert.decreaseThreshold}%\n\n` +
                    `🔔 Você será notificado quando o preço cair!`,
                    {
                        parse_mode: 'Markdown'
                    }
                );
            }
        );
    }
}