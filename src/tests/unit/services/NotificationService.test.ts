import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NotificationService, TelegramChannel, INotificationChannel, PriceAlertData } from '../../../services/NotificationService';

describe('NotificationService', () => {
  describe('sendPriceAlert', () => {
    it('deve enviar alerta para todos os canais e retornar true quando todos enviam com sucesso', async () => {
      const mockChannel1: INotificationChannel = {
        name: 'channel1',
        send: vi.fn().mockResolvedValue(true)
      };
      const mockChannel2: INotificationChannel = {
        name: 'channel2',
        send: vi.fn().mockResolvedValue(true)
      };

      const notificationService = new NotificationService([mockChannel1, mockChannel2]);
      const alertData: PriceAlertData = {
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      };

      const result = await notificationService.sendPriceAlert(alertData);

      expect(result).toBe(true);
      expect(mockChannel1.send).toHaveBeenCalledWith('123', expect.any(String));
      expect(mockChannel2.send).toHaveBeenCalledWith('123', expect.any(String));
    });

    it('deve retornar true quando pelo menos um canal envia com sucesso', async () => {
      const mockChannel1: INotificationChannel = {
        name: 'channel1',
        send: vi.fn().mockResolvedValue(false)
      };
      const mockChannel2: INotificationChannel = {
        name: 'channel2',
        send: vi.fn().mockResolvedValue(true)
      };

      const notificationService = new NotificationService([mockChannel1, mockChannel2]);
      const alertData: PriceAlertData = {
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      };

      const result = await notificationService.sendPriceAlert(alertData);

      expect(result).toBe(true);
    });

    it('deve retornar false quando todos os canais falham', async () => {
      const mockChannel1: INotificationChannel = {
        name: 'channel1',
        send: vi.fn().mockResolvedValue(false)
      };
      const mockChannel2: INotificationChannel = {
        name: 'channel2',
        send: vi.fn().mockResolvedValue(false)
      };

      const notificationService = new NotificationService([mockChannel1, mockChannel2]);
      const alertData: PriceAlertData = {
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      };

      const result = await notificationService.sendPriceAlert(alertData);

      expect(result).toBe(false);
    });

    it('deve formatar mensagem corretamente para queda de preço', async () => {
      let capturedMessage = '';
      const mockChannel: INotificationChannel = {
        name: 'channel',
        send: vi.fn().mockImplementation((userId, message) => {
          capturedMessage = message;
          return Promise.resolve(true);
        })
      };

      const notificationService = new NotificationService([mockChannel]);
      const alertData: PriceAlertData = {
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      };

      await notificationService.sendPriceAlert(alertData);

      expect(capturedMessage).toContain('Alerta de Preço');
      expect(capturedMessage).toContain('AK-47 | Redline');
      expect(capturedMessage).toContain('100.00');
      expect(capturedMessage).toContain('90.00');
      expect(capturedMessage).toContain('caiu');
      expect(capturedMessage).toContain('10.00%');
    });

    it('deve formatar mensagem corretamente para aumento de preço', async () => {
      let capturedMessage = '';
      const mockChannel: INotificationChannel = {
        name: 'channel',
        send: vi.fn().mockImplementation((userId, message) => {
          capturedMessage = message;
          return Promise.resolve(true);
        })
      };

      const notificationService = new NotificationService([mockChannel]);
      const alertData: PriceAlertData = {
        idTelegram: '123',
        skinName: 'AWP | Dragon Lore',
        lastPrice: 100,
        currentPrice: 115,
        variation: 15
      };

      await notificationService.sendPriceAlert(alertData);

      expect(capturedMessage).toContain('subiu');
      expect(capturedMessage).toContain('15.00%');
    });

    it('deve funcionar com array vazio de canais', async () => {
      const notificationService = new NotificationService([]);
      const alertData: PriceAlertData = {
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      };

      const result = await notificationService.sendPriceAlert(alertData);

      expect(result).toBe(false);
    });
  });
});

describe('TelegramChannel', () => {
  it('deve ter nome telegram', () => {
    const mockBot = {
      api: {
        sendMessage: vi.fn()
      }
    };
    const channel = new TelegramChannel(mockBot as any);
    expect(channel.name).toBe('telegram');
  });

  describe('send', () => {
    it('deve enviar mensagem com sucesso e retornar true', async () => {
      const mockBot = {
        api: {
          sendMessage: vi.fn().mockResolvedValue({})
        }
      };

      const channel = new TelegramChannel(mockBot as any);
      const result = await channel.send('123', 'Mensagem de teste');

      expect(result).toBe(true);
      expect(mockBot.api.sendMessage).toHaveBeenCalledWith('123', 'Mensagem de teste', { parse_mode: 'Markdown' });
    });

    it('deve retornar false quando envio falha', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const mockBot = {
        api: {
          sendMessage: vi.fn().mockRejectedValue(new Error('API Error'))
        }
      };

      const channel = new TelegramChannel(mockBot as any);
      const result = await channel.send('123', 'Mensagem de teste');

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});
