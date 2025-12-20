import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { MessageHandlerRegistry } from '../../../bot/registries/MessageHandlerRegistry';
import { SkinNameHandler } from '../../../bot/handlers/SkinNameHandler';
import { DecreaseThresholdHandler } from '../../../bot/handlers/DecreaseThresholdHandler';
import { IncreaseThresholdHandler } from '../../../bot/handlers/IncreaseThresholdHandler';
import { UserRepository } from '../../../repositories/UserRepository';
import { getTestDatabase, cleanupTestDatabase, disconnectTestDatabase } from '../setup/testDatabase';
import { UserStep } from '../../../shared';

describe('MessageHandlerRegistry Integration', () => {
  let userRepository: UserRepository;
  let registry: MessageHandlerRegistry;
  let mockBot: any;
  let messageCallback: any;

  beforeAll(() => {
    const testDb = getTestDatabase();
    userRepository = new UserRepository(testDb);
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
    vi.clearAllMocks();

    mockBot = {
      on: vi.fn((event: string, callback: any) => {
        messageCallback = callback;
      })
    };

    const handlers = [
      new SkinNameHandler(1, userRepository),
      new DecreaseThresholdHandler(2, userRepository),
      new IncreaseThresholdHandler(3, userRepository)
    ];

    registry = new MessageHandlerRegistry(mockBot, handlers, userRepository);
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('registerAll', () => {
    it('deve registrar listener para message:text', async () => {
      await registry.registerAll();

      expect(mockBot.on).toHaveBeenCalledWith('message:text', expect.any(Function));
    });
  });

  describe('roteamento de handlers', () => {
    it('deve rotear para SkinNameHandler quando usuário está no step 1', async () => {
      await registry.registerAll();

      const mockReply = vi.fn().mockResolvedValue({});
      const context = {
        message: { text: 'AK-47 | Redline (Field-Tested)' },
        from: { id: 123, first_name: 'John', username: 'john' },
        reply: mockReply
      };

      await messageCallback(context);

      const user = await userRepository.getUserByTelegramId('123');
      expect(user?.skin).toBe('AK-47 | Redline (Field-Tested)');
    });

    it('deve rotear para DecreaseThresholdHandler quando usuário está no step 2', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DECREASE_THRESHOLD,
        idTelegram: '456',
        skin: 'AK-47 | Redline'
      });

      await registry.registerAll();

      const mockReply = vi.fn().mockResolvedValue({});
      const context = {
        message: { text: '10' },
        from: { id: 456 },
        reply: mockReply
      };

      await messageCallback(context);

      const user = await userRepository.getUserByTelegramId('456');
      expect(user?.decreaseThreshold).toBe('10');
    });

    it('deve rotear para IncreaseThresholdHandler quando usuário está no step 3', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.INCREASE_THRESHOLD,
        idTelegram: '789',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('789', 'decreaseThreshold', '5');

      await registry.registerAll();

      const mockReply = vi.fn().mockResolvedValue({});
      const context = {
        message: { text: '15' },
        from: { id: 789 },
        reply: mockReply
      };

      await messageCallback(context);

      const user = await userRepository.getUserByTelegramId('789');
      expect(user?.increaseThreshold).toBe('15');
      expect(user?.step).toBe(UserStep.DONE);
    });

    it('deve ignorar comandos que começam com /', async () => {
      await registry.registerAll();

      const mockReply = vi.fn().mockResolvedValue({});
      const context = {
        message: { text: '/start' },
        from: { id: 123 },
        reply: mockReply
      };

      await messageCallback(context);

      const user = await userRepository.getUserByTelegramId('123');
      expect(user).toBeNull();
    });
  });

  describe('fluxo completo via registry', () => {
    it('deve completar cadastro passando por todos os handlers', async () => {
      await registry.registerAll();

      const mockReply = vi.fn().mockResolvedValue({});

      await messageCallback({
        message: { text: 'AK-47 | Redline (Field-Tested)' },
        from: { id: 999, first_name: 'Test', username: 'testuser' },
        reply: mockReply
      });

      await messageCallback({
        message: { text: '10' },
        from: { id: 999 },
        reply: mockReply
      });

      await messageCallback({
        message: { text: '15' },
        from: { id: 999 },
        reply: mockReply
      });

      const user = await userRepository.getUserByTelegramId('999');
      expect(user?.step).toBe(UserStep.DONE);
      expect(user?.skin).toBe('AK-47 | Redline (Field-Tested)');
      expect(user?.decreaseThreshold).toBe('10');
      expect(user?.increaseThreshold).toBe('15');
    });
  });
});
