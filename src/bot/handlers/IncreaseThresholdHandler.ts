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

export class IncreaseThresholdHandler implements IMessage {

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
                context.from?.id.toString() || "";

            const input =
                context.message?.text?.trim() || "";

            const validation =
                validateThreshold(
                    input,
                    "increase"
                );

            if (!validation.isValid) {

                await context.reply(
                    validation.errorMessage!
                );

                return;
            }

            const alerts =
                await this.alertRepository.getAlertsByTelegramId(
                    idTelegram
                );

            const alert =
                alerts[0];

            if (!alert) {

                await context.reply(
                    "Nenhum alerta encontrado."
                );

                return;
            }

            await this.alertRepository.updateAlertThreshold(
                idTelegram,
                alert.skinName,
                "increaseThreshold",
                validation.value!.toString()
            );

            await this.userRepository.updateUserStep(
                idTelegram,
                UserStep.DONE
            );

            const updatedAlert =
                await this.alertRepository.getAlertByUserAndSkin(
                    idTelegram,
                    alert.skinName
                );

            await context.replyWithPhoto(
                updatedAlert?.imageUrl ||
                "https://cdn.cloudflare.steamstatic.com/apps/csgo/images/csgo_react/social/cs2.jpg",
                {
                    parse_mode: "Markdown",

                    caption:
`✅ *Configuração concluída!*

🎯 *${updatedAlert?.skinName}*

📉 *Queda:* -${updatedAlert?.decreaseThreshold}% 

📈 *Alta:* +${validation.value}%

🔔 Você será notificado quando o preço atingir essas variações.`,

                    reply_markup: {
                        inline_keyboard: [
                            [
                                {
                                    text:
                                        "🛒 Ver no Mercado Steam",

                                    url:
                                        updatedAlert?.steamMarketUrl ||
                                        "https://steamcommunity.com/market"
                                }
                            ]
                        ]
                    }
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