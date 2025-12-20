import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UserService } from '../../../services/UserService';
import { IUserRepository, IUser } from '../../../interfaces';

describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: IUserRepository;

  beforeEach(() => {
    mockUserRepository = {
      getAllUsers: vi.fn(),
      getUserByTelegramId: vi.fn(),
      updateUserStep: vi.fn(),
      updateUserThreshold: vi.fn(),
      obtainUserInformation: vi.fn(),
      createUser: vi.fn()
    };
    userService = new UserService(mockUserRepository);
  });

  describe('getUserInfo', () => {
    it('deve retornar informações do usuário com sucesso', async () => {
      const mockUsers: IUser[] = [{
        first_name: 'John',
        username: 'john_doe',
        step: 'done',
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      }];
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue(mockUsers);

      const result = await userService.getUserInfo('123', 'AK-47 | Redline');

      expect(result).toEqual(mockUsers);
      expect(mockUserRepository.obtainUserInformation).toHaveBeenCalledWith('123', 'AK-47 | Redline');
    });

    it('deve retornar array vazio quando usuário não existe', async () => {
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue([]);

      const result = await userService.getUserInfo('999', 'Skin Inexistente');

      expect(result).toEqual([]);
    });

    it('deve propagar erro do repositório', async () => {
      vi.mocked(mockUserRepository.obtainUserInformation).mockRejectedValue(new Error('Database error'));

      await expect(userService.getUserInfo('123', 'AK-47')).rejects.toThrow('Database error');
    });
  });

  describe('createUser', () => {
    it('deve criar usuário com sucesso', async () => {
      const newUser: IUser = {
        first_name: 'John',
        username: 'john_doe',
        step: '1',
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      };
      vi.mocked(mockUserRepository.createUser).mockResolvedValue([newUser]);

      const result = await userService.createUser(newUser);

      expect(result).toEqual([newUser]);
      expect(mockUserRepository.createUser).toHaveBeenCalledWith(newUser);
    });

    it('deve propagar erro do repositório', async () => {
      const newUser: IUser = {
        first_name: 'John',
        username: 'john_doe',
        step: '1',
        idTelegram: '123',
        skin: 'AK-47'
      };
      vi.mocked(mockUserRepository.createUser).mockRejectedValue(new Error('Database error'));

      await expect(userService.createUser(newUser)).rejects.toThrow('Database error');
    });
  });
});
