import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HelpBot } from '../../../bot/commands/HelpCommand';

describe('HelpBot', () => {
  let helpBot: HelpBot;
  let mockBot: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockBot = {
      command: vi.fn()
    };
    helpBot = new HelpBot(mockBot);
  });

  it('deve ter nome "help"', () => {
    expect(helpBot.name).toBe('help');
  });

  describe('execute', () => {
    it('deve registrar comando no bot', async () => {
      await helpBot.execute();

      expect(mockBot.command).toHaveBeenCalledWith('help', expect.any(Function));
    });

    it('deve responder com mensagem de ajuda quando comando é executado', async () => {
      await helpBot.execute();

      const commandHandler = mockBot.command.mock.calls[0][1];
      const mockContext = {
        reply: vi.fn().mockResolvedValue({})
      };

      await commandHandler(mockContext);

      expect(mockContext.reply).toHaveBeenCalled();
    });
  });
});
