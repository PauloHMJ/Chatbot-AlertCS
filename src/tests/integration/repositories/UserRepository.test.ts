import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { UserRepository } from '../../../repositories/UserRepository';
import { getTestDatabase, cleanupTestDatabase, disconnectTestDatabase } from '../setup/testDatabase';
import { UserStep } from '../../../shared';

describe('UserRepository Integration', () => {
  let userRepository: UserRepository;

  beforeAll(() => {
    const testDb = getTestDatabase();
    userRepository = new UserRepository(testDb);
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('createUser', () => {
    it('deve criar um novo usuário no banco', async () => {
      const newUser = {
        first_name: 'John',
        username: 'john_doe',
        step: UserStep.SKIN_NAME,
        idTelegram: '123456',
        skin: 'AK-47 | Redline (Field-Tested)'
      };

      const result = await userRepository.createUser(newUser);

      expect(result).toHaveLength(1);
      expect(result[0].first_name).toBe('John');
      expect(result[0].username).toBe('john_doe');
      expect(result[0].idTelegram).toBe('123456');
    });

    it('deve gerar id automaticamente', async () => {
      const newUser = {
        first_name: 'Jane',
        username: 'jane_doe',
        step: UserStep.SKIN_NAME,
        idTelegram: '789',
        skin: 'AWP | Dragon Lore'
      };

      const result = await userRepository.createUser(newUser);

      expect(result[0].id).toBeDefined();
      expect(typeof result[0].id).toBe('string');
    });
  });

  describe('getUserByTelegramId', () => {
    it('deve retornar usuário existente', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john_doe',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });

      const result = await userRepository.getUserByTelegramId('123');

      expect(result).not.toBeNull();
      expect(result?.first_name).toBe('John');
      expect(result?.idTelegram).toBe('123');
    });

    it('deve retornar null para usuário inexistente', async () => {
      const result = await userRepository.getUserByTelegramId('999999');

      expect(result).toBeNull();
    });
  });

  describe('getAllUsers', () => {
    it('deve retornar lista vazia quando não há usuários', async () => {
      const result = await userRepository.getAllUsers();

      expect(result).toEqual([]);
    });

    it('deve retornar todos os usuários', async () => {
      await userRepository.createUser({
        first_name: 'User1',
        username: 'user1',
        step: UserStep.DONE,
        idTelegram: '111',
        skin: 'AK-47 | Redline'
      });
      await userRepository.createUser({
        first_name: 'User2',
        username: 'user2',
        step: UserStep.DONE,
        idTelegram: '222',
        skin: 'AWP | Asiimov'
      });

      const result = await userRepository.getAllUsers();

      expect(result).toHaveLength(2);
      expect(result.map(u => u.idTelegram)).toContain('111');
      expect(result.map(u => u.idTelegram)).toContain('222');
    });
  });

  describe('updateUserStep', () => {
    it('deve atualizar o step do usuário', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.SKIN_NAME,
        idTelegram: '123',
        skin: 'AK-47'
      });

      await userRepository.updateUserStep('123', UserStep.DONE);

      const user = await userRepository.getUserByTelegramId('123');
      expect(user?.step).toBe(UserStep.DONE);
    });
  });

  describe('updateUserThreshold', () => {
    it('deve atualizar decreaseThreshold', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47'
      });

      await userRepository.updateUserThreshold('123', 'decreaseThreshold', '10');

      const user = await userRepository.getUserByTelegramId('123');
      expect(user?.decreaseThreshold).toBe('10');
    });

    it('deve atualizar increaseThreshold', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47'
      });

      await userRepository.updateUserThreshold('123', 'increaseThreshold', '15');

      const user = await userRepository.getUserByTelegramId('123');
      expect(user?.increaseThreshold).toBe('15');
    });
  });

  describe('obtainUserInformation', () => {
    it('deve retornar usuário por telegram id e skin', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });

      const result = await userRepository.obtainUserInformation('123', 'AK-47 | Redline');

      expect(result).toHaveLength(1);
      expect(result[0].skin).toBe('AK-47 | Redline');
    });

    it('deve retornar vazio quando skin não corresponde', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });

      const result = await userRepository.obtainUserInformation('123', 'AWP | Dragon Lore');

      expect(result).toHaveLength(0);
    });
  });
});
