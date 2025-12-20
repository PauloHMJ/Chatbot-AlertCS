import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { UserService } from '../../../services/UserService';
import { UserRepository } from '../../../repositories/UserRepository';
import { getTestDatabase, cleanupTestDatabase, disconnectTestDatabase } from '../setup/testDatabase';
import { UserStep } from '../../../shared';

describe('UserService Integration', () => {
  let userRepository: UserRepository;
  let userService: UserService;

  beforeAll(() => {
    const testDb = getTestDatabase();
    userRepository = new UserRepository(testDb);
    userService = new UserService(userRepository);
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('getUserInfo', () => {
    it('deve retornar informações do usuário por telegram id e skin', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john_doe',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });

      const result = await userService.getUserInfo('123', 'AK-47 | Redline');

      expect(result).toHaveLength(1);
      expect(result[0].first_name).toBe('John');
    });

    it('deve retornar vazio quando usuário não existe', async () => {
      const result = await userService.getUserInfo('999', 'Skin');

      expect(result).toEqual([]);
    });
  });

  describe('createUser', () => {
    it('deve criar usuário no repositório', async () => {
      const newUser = {
        first_name: 'Jane',
        username: 'jane_doe',
        step: UserStep.DECREASE_THRESHOLD,
        idTelegram: '456',
        skin: 'AK-47 | Redline (Field-Tested)'
      };

      await userService.createUser(newUser);

      const user = await userRepository.getUserByTelegramId('456');
      expect(user).not.toBeNull();
      expect(user?.first_name).toBe('Jane');
      expect(user?.username).toBe('jane_doe');
      expect(user?.skin).toBe('AK-47 | Redline (Field-Tested)');
    });

    it('deve criar múltiplos usuários', async () => {
      await userService.createUser({
        first_name: 'User1',
        username: 'user1',
        step: UserStep.DONE,
        idTelegram: '111',
        skin: 'Skin1'
      });
      await userService.createUser({
        first_name: 'User2',
        username: 'user2',
        step: UserStep.DONE,
        idTelegram: '222',
        skin: 'Skin2'
      });

      const users = await userRepository.getAllUsers();
      expect(users).toHaveLength(2);
    });
  });

  describe('fluxo completo de usuário', () => {
    it('deve criar e recuperar usuário', async () => {
      const newUser = {
        first_name: 'Test',
        username: 'testuser',
        step: UserStep.DONE,
        idTelegram: '789',
        skin: 'AWP | Dragon Lore'
      };

      await userService.createUser(newUser);

      const result = await userService.getUserInfo('789', 'AWP | Dragon Lore');
      expect(result).toHaveLength(1);
      expect(result[0].first_name).toBe('Test');
    });
  });
});
