import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StartBot } from '../../../bot/commands/StartCommand';

describe('StartBot', () => {
  let startBot: StartBot;
  let mockBot: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockBot = {
      command: vi.fn()
    };
    startBot = new StartBot(mockBot);
  });

  it('deve ter nome "start"', () => {
    expect(startBot.name).toBe('start');
  });

  describe('execute', () => {
    it('deve registrar comando no bot', async () => {
      await startBot.execute();

      expect(mockBot.command).toHaveBeenCalledWith('start', expect.any(Function));
    });

    it('deve responder com mensagem de boas-vindas quando comando é executado', async () => {
      await startBot.execute();

      const commandHandler = mockBot.command.mock.calls[0][1];
      const mockContext = {
        reply: vi.fn().mockResolvedValue({})
      };

      await commandHandler(mockContext);

      expect(mockContext.reply).toHaveBeenCalled();
      const replyMessage = mockContext.reply.mock.calls[0][0];
      expect(replyMessage).toContain('Olá');
    });
  });
});
