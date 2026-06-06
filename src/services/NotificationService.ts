import { Bot } from 'grammy';

export interface PriceAlertData {
  idTelegram: string;
  skinName: string;
  lastPrice: number;
  currentPrice: number;
  variation: number;

  imageUrl?: string;
  steamMarketUrl?: string;
}

export interface INotificationChannel {
  readonly name: string;

  send(
    userId: string,
    message: string,
    imageUrl?: string,
    steamMarketUrl?: string
  ): Promise<boolean>;
}

export class TelegramChannel implements INotificationChannel {

  public readonly name = 'telegram';

  constructor(
    private readonly bot: Bot
  ) {}

  public async send(
    userId: string,
    message: string,
    imageUrl?: string,
    steamMarketUrl?: string
  ): Promise<boolean> {

    try {

      if (imageUrl) {

        await this.bot.api.sendPhoto(
          userId,
          imageUrl,
          {
            parse_mode: 'Markdown',

            caption: message,

            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: '🛒 Ver no Mercado Steam',
                    url:
                      steamMarketUrl ||
                      'https://steamcommunity.com/market'
                  }
                ]
              ]
            }
          }
        );

      } else {

        await this.bot.api.sendMessage(
          userId,
          message,
          {
            parse_mode: 'Markdown'
          }
        );
      }

      return true;

    } catch (error) {

      console.error(
        `[TelegramChannel] Erro ao enviar para ${userId}:`,
        error
      );

      return false;
    }
  }
}

export interface INotificationService {

  sendPriceAlert(
    data: PriceAlertData
  ): Promise<boolean>;
}

export class NotificationService
  implements INotificationService {

  constructor(
    private readonly channels: INotificationChannel[]
  ) {}

  public async sendPriceAlert(
    data: PriceAlertData
  ): Promise<boolean> {

    const message =
      this.formatPriceAlertMessage(data);

    const results =
      await Promise.all(

        this.channels.map(

          channel =>
            channel.send(
              data.idTelegram,
              message,
              data.imageUrl,
              data.steamMarketUrl
            )
        )
      );

    return results.some(
      result => result === true
    );
  }

  private formatPriceAlertMessage(
    data: PriceAlertData
  ): string {

    const {
      skinName,
      lastPrice,
      currentPrice,
      variation
    } = data;

    const direction =
      variation > 0
        ? '📈 subiu'
        : '📉 caiu';

    const formattedLastPrice =
      lastPrice.toFixed(2);

    const formattedCurrentPrice =
      currentPrice.toFixed(2);

    const formattedVariation =
      Math.abs(variation).toFixed(2);

    return [
      `🎮 *Alerta de Preço*`,
      ``,
      `🎯 *${skinName}*`,
      ``,
      `💰 *Preço anterior:* R$ ${formattedLastPrice}`,
      `💰 *Preço atual:* R$ ${formattedCurrentPrice}`,
      `📊 *Variação:* ${direction} ${formattedVariation}%`
    ].join('\n');
  }
}