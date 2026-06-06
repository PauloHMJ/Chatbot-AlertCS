import { Context } from "grammy";

import {
    IMessage,
    IUserRepository
} from "../../interfaces";

import { AlertRepository } from "../../repositories/AlertRepository";

import {
    ProviderError
} from "../../shared/errors/Error";

import {
    UserStep,
    validateThreshold
} from "../../shared";

export class DecreaseThresholdHandler
    implements IMessage {

    public readonly step: number;

    constructor(
        step: number,
        private readonly userRepository: IUserRepository,
        private readonly alertRepository: AlertRepository
    ) {
        this.step = step;
    }

    public async execute(
        context: Context
    ): Promise<void> {

        try {

            const idTelegram =
                context.from?.id.toString() || '';

            const input =
                context.message?.text?.trim() || '';

            const validation =
                validateThreshold(
                    input,
                    'decrease'
                );

            if (!validation.isValid) {

                await context.reply(
                    validation.errorMessage!
                );

                return;
            }

            const alerts =
                await this.alertRepository
                    .getAlertsByTelegramId(
                        idTelegram
                    );

            const currentAlert =
                alerts[0];

            if (!currentAlert) {

                await context.reply(
                    "Nenhum alerta encontrado."
                );

                return;
            }

            await this.alertRepository
                .updateAlertThreshold(
                    idTelegram,
                    currentAlert.skinName,
                    "decreaseThreshold",
                    validation.value!.toString()
                );

            await this.userRepository
                .updateUserStep(
                    idTelegram,
                    UserStep.INCREASE_THRESHOLD
                );

            await context.reply(
`📉 Alerta de queda definido para *-${validation.value}%*!

🎯 Skin: *${currentAlert.skinName}*

Agora envie a porcentagem de aumento.

Exemplo:
\`15\` → alerta quando subir +15%

Ou envie:
/skip`,
                {
                    parse_mode: "Markdown"
                }
            );

        } catch (error) {

            console.error(error);

            if (error instanceof ProviderError) {

                await context.reply(
                    error.message
                );

            } else {

                await context.reply(
                    "Não foi possível salvar a configuração. Tente novamente!"
                );
            }
        }
    }
}