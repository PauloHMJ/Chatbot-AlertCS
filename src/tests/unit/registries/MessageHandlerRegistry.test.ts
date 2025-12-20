import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MessageHandlerRegistry } from '../../../bot/registries/MessageHandlerRegistry';
import { IUserRepository, IMessage } from '../../../interfaces';

describe('MessageHandlerRegistry', () => {
  let registry: MessageHandlerRegistry;
  let mockBot: any;
  let mockHandlers: IMessage[];
  let mockUserRepository: IUserRepository;
  let messageCallback: any;

  beforeEach(() => {
    vi.clearAllMocks();

    mockBot = {
      on: vi.fn((event: string, callback: any) => {
        messageCallback = callback;
      })
    };

    mockHandlers = [
      { step: 1, execute: vi.fn() },
      { step: 2, execute: vi.fn() },
      { step: 3, execute: vi.fn() }
    ];

    mockUserRepository = {
      getAllUsers: vi.fn(),
      getUserByTelegramId: vi.fn().mockResolvedValue({ step: '1' }),
      updateUserStep: vi.fn(),
      updateUserThreshold: vi.fn(),
      obtainUserInformation: vi.fn(),
      createUser: vi.fn()
    };

    registry = new MessageHandlerRegistry(mockBot, mockHandlers, mockUserRepository);
  });

  describe('registerAll', () => {
    it('deve registrar listener para message:text', async () => {
      await registry.registerAll();

      expect(mockBot.on).toHaveBeenCalledWith('message:text', expect.any(Function));
    });

    it('deve ignorar mensagens que começam com /', async () => {
      await registry.registerAll();

      const context = {
        message: { text: '/start' },
        from: { id: 123 }
      };

      await messageCallback(context);

      expect(mockUserRepository.getUserByTelegramId).not.toHaveBeenCalled();
    });

    it('deve buscar usuário pelo idTelegram', async () => {
      await registry.registerAll();

      const context = {
        message: { text: 'AK-47' },
        from: { id: 123 }
      };

      await messageCallback(context);

      expect(mockUserRepository.getUserByTelegramId).toHaveBeenCalledWith('123');
    });

    it('deve executar handler correspondente ao step do usuário', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue({
        first_name: 'John',
        username: 'john_doe',
        step: '2',
        idTelegram: '123',
        skin: '',
        decreaseThreshold: '',
        increaseThreshold: ''
      });

      await registry.registerAll();

      const context = {
        message: { text: 'teste' },
        from: { id: 123 }
      };

      await messageCallback(context);

      expect(mockHandlers[1].execute).toHaveBeenCalledWith(context);
    });

    it('deve usar step 1 quando usuário não existe', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue(null);

      await registry.registerAll();

      const context = {
        message: { text: 'teste' },
        from: { id: 123 }
      };

      await messageCallback(context);

      expect(mockHandlers[0].execute).toHaveBeenCalledWith(context);
    });

    it('deve usar step 1 quando usuário não tem step definido', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue({
        first_name: 'John',
        username: 'john_doe',
        step: '',
        idTelegram: '123',
        skin: '',
        decreaseThreshold: '',
        increaseThreshold: ''
      });

      await registry.registerAll();

      const context = {
        message: { text: 'teste' },
        from: { id: 123 }
      };

      await messageCallback(context);

      expect(mockHandlers[0].execute).toHaveBeenCalledWith(context);
    });

    it('deve usar string vazia quando context.from é undefined', async () => {
      await registry.registerAll();

      const context = {
        message: { text: 'teste' },
        from: undefined
      };

      await messageCallback(context);

      expect(mockUserRepository.getUserByTelegramId).toHaveBeenCalledWith('');
    });

    it('não deve executar handler quando não há handler para o step', async () => {
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue({
        first_name: 'John',
        username: 'john_doe',
        step: '99',
        idTelegram: '123',
        skin: '',
        decreaseThreshold: '',
        increaseThreshold: ''
      });

      await registry.registerAll();

      const context = {
        message: { text: 'teste' },
        from: { id: 123 }
      };

      await messageCallback(context);

      mockHandlers.forEach((handler) => {
        expect(handler.execute).not.toHaveBeenCalled();
      });
    });

    it('deve funcionar com lista vazia de handlers', async () => {
      registry = new MessageHandlerRegistry(mockBot, [], mockUserRepository);
      await registry.registerAll();

      const context = {
        message: { text: 'teste' },
        from: { id: 123 }
      };

      await messageCallback(context);

      expect(mockUserRepository.getUserByTelegramId).toHaveBeenCalled();
    });
  });
});
