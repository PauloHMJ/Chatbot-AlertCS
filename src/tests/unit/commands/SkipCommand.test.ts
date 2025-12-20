import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SkipCommand } from '../../../bot/commands/SkipCommand';
import { IUserRepository } from '../../../interfaces';
import { UserStep } from '../../../shared';

describe('SkipCommand', () => {
  let skipCommand: SkipCommand;
  let mockBot: any;
  let mockUserRepository: IUserRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    mockBot = {
      command: vi.fn()
    };
    mockUserRepository = {
      getAllUsers: vi.fn(),
      getUserByTelegramId: vi.fn(),
      updateUserStep: vi.fn().mockResolvedValue(undefined),
      updateUserThreshold: vi.fn(),
      obtainUserInformation: vi.fn(),
      createUser: vi.fn()
    };
    skipCommand = new SkipCommand(mockBot, mockUserRepository);
  });

  it('deve ter nome "skip"', () => {
    expect(skipCommand.name).toBe('skip');
  });

  describe('execute', () => {
    it('deve registrar comando no bot', async () => {
      await skipCommand.execute();

      expect(mockBot.command).toHaveBeenCalledWith('skip', expect.any(Function));
    });

    it('deve informar quando usuário não existe', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue(null);
      await skipCommand.execute();

      const commandHandler = mockBot.command.mock.calls[0][1];
      const mockContext = {
        from: { id: 123 },
        reply: vi.fn().mockResolvedValue({})
      };

      await commandHandler(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('ainda não iniciou')
      );
    });

    it('deve informar quando usuário não está no step de aumento', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue({
        first_name: 'John',
        username: 'john_doe',
        step: UserStep.SKIN_NAME,
        idTelegram: '123',
        skin: 'AK-47',
        decreaseThreshold: '10',
        increaseThreshold: ''
      });
      await skipCommand.execute();

      const commandHandler = mockBot.command.mock.calls[0][1];
      const mockContext = {
        from: { id: 123 },
        reply: vi.fn().mockResolvedValue({})
      };

      await commandHandler(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('só pode ser usado na etapa de definição de aumento')
      );
    });

    it('deve pular etapa quando usuário está no step correto', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue({
        first_name: 'John',
        username: 'john_doe',
        step: UserStep.INCREASE_THRESHOLD,
        idTelegram: '123',
        skin: 'AK-47 | Redline',
        decreaseThreshold: '10',
        increaseThreshold: ''
      });
      await skipCommand.execute();

      const commandHandler = mockBot.command.mock.calls[0][1];
      const mockContext = {
        from: { id: 123 },
        reply: vi.fn().mockResolvedValue({})
      };

      await commandHandler(mockContext);

      expect(mockUserRepository.updateUserStep).toHaveBeenCalledWith('123', UserStep.DONE);
      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('Configuração completa!'),
        { parse_mode: 'Markdown' }
      );
    });

    it('deve mostrar resumo com skin e threshold', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue({
        first_name: 'John',
        username: 'john_doe',
        step: UserStep.INCREASE_THRESHOLD,
        idTelegram: '123',
        skin: 'AK-47 | Redline',
        decreaseThreshold: '15',
        increaseThreshold: ''
      });
      await skipCommand.execute();

      const commandHandler = mockBot.command.mock.calls[0][1];
      const mockContext = {
        from: { id: 123 },
        reply: vi.fn().mockResolvedValue({})
      };

      await commandHandler(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('AK-47 | Redline'),
        expect.any(Object)
      );
      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('-15%'),
        expect.any(Object)
      );
    });

    it('deve tratar context.from undefined', async () => {
      await skipCommand.execute();

      const commandHandler = mockBot.command.mock.calls[0][1];
      const mockContext = {
        from: undefined,
        reply: vi.fn().mockResolvedValue({})
      };

      await commandHandler(mockContext);

      expect(mockUserRepository.getUserByTelegramId).toHaveBeenCalledWith('');
    });
  });
});
