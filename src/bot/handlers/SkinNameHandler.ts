import axios from "axios";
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
    validateSkinName
} from "../../shared";

export class SkinNameHandler implements IMessage {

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

            const skinName =
                context.message?.text?.trim() || '';

            const idTelegram =
                context.from?.id.toString() || '';

            const validation =
                validateSkinName(skinName);

            if (!validation.isValid) {

                await context.reply(
                    validation.errorMessage!
                );

                return;
            }

            const marketResponse =
                await axios.get(
                    `https://steamcommunity.com/market/search/render/?query=${encodeURIComponent(skinName)}&start=0&count=20&search_descriptions=0&sort_column=popular&sort_dir=desc&appid=730&norender=1`
                );

            const results =
                marketResponse.data.results || [];

            const result =
                results.find(
                    (item: any) =>
                        item.hash_name
                            ?.toLowerCase()
                            .includes(
                                skinName.toLowerCase()
                            )
                );

            if (!result) {

                await context.reply(
                    "❌ Skin não encontrada no Mercado Steam."
                );

                return;
            }

            const officialSkinName =
                result.hash_name;

            const iconUrl =
                result.asset_description?.icon_url;

            const imageUrl =
                iconUrl
                    ? `https://community.akamai.steamstatic.com/economy/image/${iconUrl}/360fx360f`
                    : "https://cdn.cloudflare.steamstatic.com/apps/csgo/images/csgo_react/social/cs2.jpg";

            const steamMarketUrl =
                `https://steamcommunity.com/market/listings/730/${encodeURIComponent(officialSkinName)}`;

            /*
             * verifica usuário
             */
            const existingUser =
                await this.userRepository.getUserByTelegramId(
                    idTelegram
                );

            if (!existingUser) {

                await this.userRepository.createUser({

                    first_name:
                        context.from?.first_name || '',

                    username:
                        context.from?.username || '',

                    step:
                        UserStep.DECREASE_THRESHOLD,

                    idTelegram
                });

            } else {

                await this.userRepository.updateUserStep(
                    idTelegram,
                    UserStep.DECREASE_THRESHOLD
                );
            }


            const existingAlert =
                await this.alertRepository.getAlertByUserAndSkin(
                    idTelegram,
                    officialSkinName
                );

            if (existingAlert) {

                await context.replyWithPhoto(
                    imageUrl,
                    {
                        caption:
`⚠️ Você já possui um alerta cadastrado para esta skin.

🎯 ${officialSkinName}`,

                        reply_markup: {
                            inline_keyboard: [
                                [
                                    {
                                        text:
                                            "🛒 Ver no Mercado Steam",

                                        url:
                                            steamMarketUrl
                                    }
                                ]
                            ]
                        }
                    }
                );

                return;
            }

            await this.alertRepository.createAlert({

                idTelegram,

                skinName:
                    officialSkinName,

                imageUrl,

                steamMarketUrl
            });

            const currentPrice =
                result.sell_price_text ||
                result.sale_price_text ||
                (
                    result.sell_price
                        ? `R$ ${(result.sell_price / 100).toFixed(2)}`
                        : null
                ) ||
                (
                    result.sale_price
                        ? `R$ ${(result.sale_price / 100).toFixed(2)}`
                        : null
                ) ||
                "Preço indisponível";

            await context.replyWithPhoto(
                imageUrl,
                {
                    parse_mode: "Markdown",

                    caption:
`✅ *Skin registrada!*

🎯 *${officialSkinName}*

💰 *Preço atual:* ${currentPrice}

📉 *Queda:* ainda não definido

📈 *Alta:* ainda não definido

Agora envie a porcentagem de queda.

Exemplo:
\`10\` → alerta quando cair -10%`,

                    reply_markup: {
                        inline_keyboard: [
                            [
                                {
                                    text:
                                        "🛒 Ver no Mercado Steam",

                                    url:
                                        steamMarketUrl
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
                    "Não foi possível prosseguir. Aguarde alguns minutos e tente novamente!"
                );
            }
        }
    }
}