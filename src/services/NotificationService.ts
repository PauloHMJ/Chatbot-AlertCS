/**
 * NotificationService - Responsável por enviar notificações
 *
 * SOLID: Open/Closed Principle (OCP) - APLICADO!
 *
 * Este serviço é:
 * - ABERTO para extensão: pode adicionar novos canais (Email, SMS, Push)
 * - FECHADO para modificação: não precisa alterar código existente
 *
 * Como funciona:
 * 1. Defina a interface INotificationChannel
 * 2. Crie quantas implementações quiser (Telegram, Email, SMS...)
 * 3. Adicione no array de channels
 * 4. Pronto! Sem modificar o NotificationService
 */

import { Bot } from 'grammy';

export interface PriceAlertData {
  idTelegram: string;
  skinName: string;
  lastPrice: number;
  currentPrice: number;
  variation: number;
}

/**
 * Interface para canais de notificação
 *
 * OCP: Qualquer novo canal só precisa implementar esta interface
 * Não precisa modificar nenhum código existente!
 */
export interface INotificationChannel {
  readonly name: string;
  send(userId: string, message: string): Promise<boolean>;
}

/**
 * Canal de notificação via Telegram
 */
export class TelegramChannel implements INotificationChannel {
  public readonly name = 'telegram';

  constructor(private readonly bot: Bot) {}

  public async send(userId: string, message: string): Promise<boolean> {
    try {
      await this.bot.api.sendMessage(userId, message, { parse_mode: 'Markdown' });
      return true;
    } catch (error) {
      console.error(`[TelegramChannel] Erro ao enviar para ${userId}:`, error);
      return false;
    }
  }
}

/**
 * Exemplo: Se quiser adicionar Email no futuro
 *
 * export class EmailChannel implements INotificationChannel {
 *   public readonly name = 'email';
 *
 *   constructor(private readonly emailService: EmailService) {}
 *
 *   public async send(userId: string, message: string): Promise<boolean> {
 *     // Implementação de email
 *   }
 * }
 */

export interface INotificationService {
  sendPriceAlert(data: PriceAlertData): Promise<boolean>;
}

export class NotificationService implements INotificationService {
  /**
   * OCP: Array de canais - adicione novos canais aqui sem modificar a lógica
   */
  constructor(private readonly channels: INotificationChannel[]) {}

  public async sendPriceAlert(data: PriceAlertData): Promise<boolean> {
    const message = this.formatPriceAlertMessage(data);

    // Envia para TODOS os canais registrados
    const results = await Promise.all(
      this.channels.map(channel => channel.send(data.idTelegram, message))
    );

    // Retorna true se pelo menos um canal enviou com sucesso
    return results.some(result => result === true);
  }

  private formatPriceAlertMessage(data: PriceAlertData): string {
    const { skinName, lastPrice, currentPrice, variation } = data;

    const direction = variation > 0 ? '📈 subiu' : '📉 caiu';
    const formattedLastPrice = lastPrice.toFixed(2);
    const formattedCurrentPrice = currentPrice.toFixed(2);
    const formattedVariation = Math.abs(variation).toFixed(2);

    return [
      `🎮 *Alerta de Preço*`,
      ``,
      `*Skin:* ${skinName}`,
      `*Preço anterior:* R$ ${formattedLastPrice}`,
      `*Preço atual:* R$ ${formattedCurrentPrice}`,
      `*Variação:* ${direction} ${formattedVariation}%`,
    ].join('\n');
  }
}
