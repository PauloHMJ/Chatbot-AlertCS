import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TelegramBot } from '../../../bot/TelegramBot';

describe('TelegramBot', () => {
  let telegramBot: TelegramBot;
  let mockBot: any;
  let mockCommands: any[];

  beforeEach(() => {
    vi.clearAllMocks();
    mockBot = {
      start: vi.fn()
    };
    mockCommands = [
      { execute: vi.fn() },
      { execute: vi.fn() },
      { execute: vi.fn() }
    ];
    telegramBot = new TelegramBot(mockBot, mockCommands);
  });

  describe('start', () => {
    it('deve registrar todos os comandos', async () => {
      await telegramBot.start();

      mockCommands.forEach((command) => {
        expect(command.execute).toHaveBeenCalled();
      });
    });

    it('deve iniciar o bot', async () => {
      await telegramBot.start();

      expect(mockBot.start).toHaveBeenCalled();
    });

    it('deve registrar comandos antes de iniciar o bot', async () => {
      const callOrder: string[] = [];

      mockCommands[0].execute.mockImplementation(() => {
        callOrder.push('command1');
      });
      mockBot.start.mockImplementation(() => {
        callOrder.push('start');
      });

      await telegramBot.start();

      expect(callOrder.indexOf('command1')).toBeLessThan(callOrder.indexOf('start'));
    });

    it('deve funcionar com lista vazia de comandos', async () => {
      telegramBot = new TelegramBot(mockBot, []);

      await telegramBot.start();

      expect(mockBot.start).toHaveBeenCalled();
    });

    it('deve chamar execute para cada comando exatamente uma vez', async () => {
      await telegramBot.start();

      mockCommands.forEach((command) => {
        expect(command.execute).toHaveBeenCalledTimes(1);
      });
    });
  });
});
