import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from 'vitest';
import { SkinNameHandler } from '../../../bot/handlers/SkinNameHandler';
import { DecreaseThresholdHandler } from '../../../bot/handlers/DecreaseThresholdHandler';
import { IncreaseThresholdHandler } from '../../../bot/handlers/IncreaseThresholdHandler';
import { UserRepository } from '../../../repositories/UserRepository';
import { getTestDatabase, cleanupTestDatabase, disconnectTestDatabase } from '../setup/testDatabase';
import { UserStep } from '../../../shared';

describe('Bot Handlers Integration', () => {
  let userRepository: UserRepository;
  let skinNameHandler: SkinNameHandler;
  let decreaseThresholdHandler: DecreaseThresholdHandler;
  let increaseThresholdHandler: IncreaseThresholdHandler;

  beforeAll(() => {
    const testDb = getTestDatabase();
    userRepository = new UserRepository(testDb);
    skinNameHandler = new SkinNameHandler(1, userRepository);
    decreaseThresholdHandler = new DecreaseThresholdHandler(2, userRepository);
    increaseThresholdHandler = new IncreaseThresholdHandler(3, userRepository);
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('Fluxo completo de cadastro', () => {
    it('deve completar fluxo de cadastro de usuário', async () => {
      const mockReply = vi.fn().mockResolvedValue({});

      const context1 = {
        message: { text: 'AK-47 | Redline (Field-Tested)' },
        from: { id: 123, first_name: 'John', username: 'john_doe' },
        reply: mockReply
      };

      await skinNameHandler.execute(context1 as any);

      let user = await userRepository.getUserByTelegramId('123');
      expect(user?.skin).toBe('AK-47 | Redline (Field-Tested)');
      expect(user?.step).toBe(UserStep.DECREASE_THRESHOLD);

      const context2 = {
        message: { text: '10' },
        from: { id: 123 },
        reply: mockReply
      };

      await decreaseThresholdHandler.execute(context2 as any);

      user = await userRepository.getUserByTelegramId('123');
      expect(user?.decreaseThreshold).toBe('10');
      expect(user?.step).toBe(UserStep.INCREASE_THRESHOLD);

      const context3 = {
        message: { text: '15' },
        from: { id: 123 },
        reply: mockReply
      };

      await increaseThresholdHandler.execute(context3 as any);

      user = await userRepository.getUserByTelegramId('123');
      expect(user?.increaseThreshold).toBe('15');
      expect(user?.step).toBe(UserStep.DONE);
    });

    it('deve rejeitar skin inválida e não criar usuário', async () => {
      const mockReply = vi.fn().mockResolvedValue({});

      const context = {
        message: { text: 'skin invalida' },
        from: { id: 456, first_name: 'Jane', username: 'jane_doe' },
        reply: mockReply
      };

      await skinNameHandler.execute(context as any);

      const user = await userRepository.getUserByTelegramId('456');
      expect(user).toBeNull();
      expect(mockReply).toHaveBeenCalledWith(expect.stringContaining('inválido'));
    });

    it('deve rejeitar threshold inválido e manter step atual', async () => {
      const mockReply = vi.fn().mockResolvedValue({});

      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DECREASE_THRESHOLD,
        idTelegram: '789',
        skin: 'AK-47 | Redline'
      });

      const context = {
        message: { text: 'abc' },
        from: { id: 789 },
        reply: mockReply
      };

      await decreaseThresholdHandler.execute(context as any);

      const user = await userRepository.getUserByTelegramId('789');
      expect(user?.decreaseThreshold).toBe('');
      expect(user?.step).toBe(UserStep.DECREASE_THRESHOLD);
    });
  });

  describe('SkinNameHandler', () => {
    it('deve criar usuário com dados corretos', async () => {
      const mockReply = vi.fn().mockResolvedValue({});

      const context = {
        message: { text: 'AWP | Dragon Lore (Factory New)' },
        from: { id: 111, first_name: 'Test', username: 'testuser' },
        reply: mockReply
      };

      await skinNameHandler.execute(context as any);

      const user = await userRepository.getUserByTelegramId('111');
      expect(user).not.toBeNull();
      expect(user?.first_name).toBe('Test');
      expect(user?.username).toBe('testuser');
      expect(user?.skin).toBe('AWP | Dragon Lore (Factory New)');
    });
  });

  describe('DecreaseThresholdHandler', () => {
    it('deve aceitar valores decimais', async () => {
      const mockReply = vi.fn().mockResolvedValue({});

      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DECREASE_THRESHOLD,
        idTelegram: '222',
        skin: 'AK-47'
      });

      const context = {
        message: { text: '10.5' },
        from: { id: 222 },
        reply: mockReply
      };

      await decreaseThresholdHandler.execute(context as any);

      const user = await userRepository.getUserByTelegramId('222');
      expect(user?.decreaseThreshold).toBe('10.5');
    });
  });

  describe('IncreaseThresholdHandler', () => {
    it('deve mostrar resumo após conclusão', async () => {
      const mockReply = vi.fn().mockResolvedValue({});

      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.INCREASE_THRESHOLD,
        idTelegram: '333',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('333', 'decreaseThreshold', '10');

      const context = {
        message: { text: '20' },
        from: { id: 333 },
        reply: mockReply
      };

      await increaseThresholdHandler.execute(context as any);

      expect(mockReply).toHaveBeenCalledWith(
        expect.stringContaining('Configuração completa'),
        expect.any(Object)
      );
    });
  });
});
