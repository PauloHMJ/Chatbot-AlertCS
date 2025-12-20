import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { StartBot } from '../../../bot/commands/StartCommand';
import { HelpBot } from '../../../bot/commands/HelpCommand';
import { SkipCommand } from '../../../bot/commands/SkipCommand';
import { UserRepository } from '../../../repositories/UserRepository';
import { getTestDatabase, cleanupTestDatabase, disconnectTestDatabase } from '../setup/testDatabase';
import { UserStep } from '../../../shared';

describe('Bot Commands Integration', () => {
  let userRepository: UserRepository;

  beforeAll(() => {
    const testDb = getTestDatabase();
    userRepository = new UserRepository(testDb);
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
    vi.clearAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('StartBot', () => {
    it('deve registrar comando /start no bot', async () => {
      const mockBot = { command: vi.fn() };
      const startBot = new StartBot(mockBot as any);

      await startBot.execute();

      expect(mockBot.command).toHaveBeenCalledWith('start', expect.any(Function));
    });

    it('deve responder com mensagem de boas-vindas', async () => {
      let commandHandler: any;
      const mockBot = {
        command: vi.fn((name, handler) => {
          commandHandler = handler;
        })
      };
      const startBot = new StartBot(mockBot as any);
      await startBot.execute();

      const mockReply = vi.fn().mockResolvedValue({});
      await commandHandler({ reply: mockReply });

      expect(mockReply).toHaveBeenCalledWith(expect.stringContaining('Olá'));
    });
  });

  describe('HelpBot', () => {
    it('deve registrar comando /help no bot', async () => {
      const mockBot = { command: vi.fn() };
      const helpBot = new HelpBot(mockBot as any);

      await helpBot.execute();

      expect(mockBot.command).toHaveBeenCalledWith('help', expect.any(Function));
    });

    it('deve responder com lista de comandos', async () => {
      let commandHandler: any;
      const mockBot = {
        command: vi.fn((name, handler) => {
          commandHandler = handler;
        })
      };
      const helpBot = new HelpBot(mockBot as any);
      await helpBot.execute();

      const mockReply = vi.fn().mockResolvedValue({});
      await commandHandler({ reply: mockReply });

      expect(mockReply).toHaveBeenCalled();
    });
  });

  describe('SkipCommand', () => {
    it('deve registrar comando /skip no bot', async () => {
      const mockBot = { command: vi.fn() };
      const skipCommand = new SkipCommand(mockBot as any, userRepository);

      await skipCommand.execute();

      expect(mockBot.command).toHaveBeenCalledWith('skip', expect.any(Function));
    });

    it('deve pular etapa quando usuário está no step INCREASE_THRESHOLD', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.INCREASE_THRESHOLD,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('123', 'decreaseThreshold', '10');

      let commandHandler: any;
      const mockBot = {
        command: vi.fn((name, handler) => {
          commandHandler = handler;
        })
      };
      const skipCommand = new SkipCommand(mockBot as any, userRepository);
      await skipCommand.execute();

      const mockReply = vi.fn().mockResolvedValue({});
      await commandHandler({
        from: { id: 123 },
        reply: mockReply
      });

      const user = await userRepository.getUserByTelegramId('123');
      expect(user?.step).toBe(UserStep.DONE);
      expect(mockReply).toHaveBeenCalledWith(
        expect.stringContaining('Configuração completa'),
        expect.any(Object)
      );
    });

    it('deve informar erro quando usuário não está no step correto', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.SKIN_NAME,
        idTelegram: '456',
        skin: ''
      });

      let commandHandler: any;
      const mockBot = {
        command: vi.fn((name, handler) => {
          commandHandler = handler;
        })
      };
      const skipCommand = new SkipCommand(mockBot as any, userRepository);
      await skipCommand.execute();

      const mockReply = vi.fn().mockResolvedValue({});
      await commandHandler({
        from: { id: 456 },
        reply: mockReply
      });

      const user = await userRepository.getUserByTelegramId('456');
      expect(user?.step).toBe(UserStep.SKIN_NAME);
      expect(mockReply).toHaveBeenCalledWith(
        expect.stringContaining('só pode ser usado')
      );
    });

    it('deve informar quando usuário não existe', async () => {
      let commandHandler: any;
      const mockBot = {
        command: vi.fn((name, handler) => {
          commandHandler = handler;
        })
      };
      const skipCommand = new SkipCommand(mockBot as any, userRepository);
      await skipCommand.execute();

      const mockReply = vi.fn().mockResolvedValue({});
      await commandHandler({
        from: { id: 999 },
        reply: mockReply
      });

      expect(mockReply).toHaveBeenCalledWith(
        expect.stringContaining('ainda não iniciou')
      );
    });
  });
});
