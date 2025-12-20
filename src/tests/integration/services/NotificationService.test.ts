import { describe, it, expect, vi } from 'vitest';
import { NotificationService, TelegramChannel, INotificationChannel } from '../../../services/NotificationService';

describe('NotificationService Integration', () => {
  describe('NotificationService com múltiplos canais', () => {
    it('deve enviar alerta para todos os canais', async () => {
      const channel1: INotificationChannel = { name: 'channel1', send: vi.fn().mockResolvedValue(true) };
      const channel2: INotificationChannel = { name: 'channel2', send: vi.fn().mockResolvedValue(true) };

      const service = new NotificationService([channel1, channel2]);

      await service.sendPriceAlert({
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      });

      expect(channel1.send).toHaveBeenCalledWith('123', expect.any(String));
      expect(channel2.send).toHaveBeenCalledWith('123', expect.any(String));
    });

    it('deve continuar mesmo se um canal falhar', async () => {
      const channel1: INotificationChannel = { name: 'channel1', send: vi.fn().mockResolvedValue(false) };
      const channel2: INotificationChannel = { name: 'channel2', send: vi.fn().mockResolvedValue(true) };

      const service = new NotificationService([channel1, channel2]);

      const result = await service.sendPriceAlert({
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      });

      expect(result).toBe(true);
      expect(channel1.send).toHaveBeenCalled();
      expect(channel2.send).toHaveBeenCalled();
    });

    it('deve retornar false quando todos os canais falham', async () => {
      const channel1: INotificationChannel = { name: 'channel1', send: vi.fn().mockResolvedValue(false) };
      const channel2: INotificationChannel = { name: 'channel2', send: vi.fn().mockResolvedValue(false) };

      const service = new NotificationService([channel1, channel2]);

      const result = await service.sendPriceAlert({
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      });

      expect(result).toBe(false);
    });
  });

  describe('TelegramChannel', () => {
    it('deve enviar mensagem via bot API', async () => {
      const mockBot = {
        api: {
          sendMessage: vi.fn().mockResolvedValue({})
        }
      };

      const channel = new TelegramChannel(mockBot as any);

      const result = await channel.send('123', 'Mensagem de teste');

      expect(result).toBe(true);
      expect(mockBot.api.sendMessage).toHaveBeenCalledWith(
        '123',
        'Mensagem de teste',
        { parse_mode: 'Markdown' }
      );
    });

    it('deve retornar false em caso de erro', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const mockBot = {
        api: {
          sendMessage: vi.fn().mockRejectedValue(new Error('API Error'))
        }
      };

      const channel = new TelegramChannel(mockBot as any);

      const result = await channel.send('123', 'Mensagem de teste');

      expect(result).toBe(false);
      consoleSpy.mockRestore();
    });
  });

  describe('formatação de mensagens', () => {
    it('deve formatar mensagem de queda de preço', async () => {
      const channel: INotificationChannel = { name: 'test', send: vi.fn().mockResolvedValue(true) };
      const service = new NotificationService([channel]);

      await service.sendPriceAlert({
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 90,
        variation: -10
      });

      const sentMessage = (channel.send as any).mock.calls[0][1];
      expect(sentMessage).toContain('AK-47 | Redline');
      expect(sentMessage).toContain('caiu');
      expect(sentMessage).toContain('100.00');
      expect(sentMessage).toContain('90.00');
    });

    it('deve formatar mensagem de aumento de preço', async () => {
      const channel: INotificationChannel = { name: 'test', send: vi.fn().mockResolvedValue(true) };
      const service = new NotificationService([channel]);

      await service.sendPriceAlert({
        idTelegram: '123',
        skinName: 'AK-47 | Redline',
        lastPrice: 100,
        currentPrice: 115,
        variation: 15
      });

      const sentMessage = (channel.send as any).mock.calls[0][1];
      expect(sentMessage).toContain('subiu');
      expect(sentMessage).toContain('15.00');
    });
  });

  describe('Integração completa de notificação', () => {
    it('deve processar alerta de preço completo', async () => {
      const mockBot = {
        api: {
          sendMessage: vi.fn().mockResolvedValue({})
        }
      };

      const channel = new TelegramChannel(mockBot as any);
      const service = new NotificationService([channel]);

      const result = await service.sendPriceAlert({
        idTelegram: '123456',
        skinName: 'AWP | Dragon Lore (Factory New)',
        lastPrice: 50000,
        currentPrice: 45000,
        variation: -10
      });

      expect(result).toBe(true);
      expect(mockBot.api.sendMessage).toHaveBeenCalledTimes(1);

      const sentMessage = mockBot.api.sendMessage.mock.calls[0][1];
      expect(sentMessage).toContain('AWP | Dragon Lore');
      expect(sentMessage).toContain('50000.00');
      expect(sentMessage).toContain('45000.00');
    });
  });
});
