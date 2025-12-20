import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SkinNameHandler } from '../../../bot/handlers/SkinNameHandler';
import { IUserRepository } from '../../../interfaces';
import { ProviderError } from '../../../shared/errors/Error';
import { UserStep } from '../../../shared';

describe('SkinNameHandler', () => {
  let handler: SkinNameHandler;
  let mockUserRepository: IUserRepository;
  let mockContext: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUserRepository = {
      getAllUsers: vi.fn(),
      getUserByTelegramId: vi.fn(),
      updateUserStep: vi.fn(),
      updateUserThreshold: vi.fn(),
      obtainUserInformation: vi.fn(),
      createUser: vi.fn()
    };
    mockContext = {
      message: { text: '' },
      from: { id: 123, first_name: 'John', username: 'john_doe' },
      reply: vi.fn().mockResolvedValue({})
    };
    handler = new SkinNameHandler(1, mockUserRepository);
  });

  it('deve ter step correto', () => {
    expect(handler.step).toBe(1);
  });

  describe('execute', () => {
    it('deve criar usuário com sucesso quando skin é válida', async () => {
      mockContext.message.text = 'AK-47 | Redline (Field-Tested)';
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue([]);
      vi.mocked(mockUserRepository.createUser).mockResolvedValue([]);

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).toHaveBeenCalledWith({
        first_name: 'John',
        username: 'john_doe',
        step: UserStep.DECREASE_THRESHOLD,
        idTelegram: '123',
        skin: 'AK-47 | Redline (Field-Tested)'
      });
      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('Skin *AK-47 | Redline (Field-Tested)* registrada!'),
        { parse_mode: 'Markdown' }
      );
    });

    it('deve rejeitar skin já monitorada pelo usuário', async () => {
      mockContext.message.text = 'AK-47 | Redline (Field-Tested)';
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue([{
        id: '1',
        first_name: 'John',
        username: 'john_doe',
        step: 'done',
        idTelegram: '123',
        skin: 'AK-47 | Redline (Field-Tested)',
        decreaseThreshold: '10',
        increaseThreshold: '0',
        createdAt: new Date(),
        updatedAt: new Date()
      }]);

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('Você já está monitorando a skin'),
        { parse_mode: 'Markdown' }
      );
    });

    it('deve rejeitar skin com formato inválido', async () => {
      mockContext.message.text = 'skin sem formato';

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('Formato inválido'));
    });

    it('deve rejeitar skin muito curta', async () => {
      mockContext.message.text = 'A|B';

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('entre 5 e 100 caracteres'));
    });

    it('deve rejeitar skin com condição inválida', async () => {
      mockContext.message.text = 'AK-47 | Redline (Nova)';

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('Condição inválida'));
    });

    it('deve tratar ProviderError corretamente', async () => {
      mockContext.message.text = 'AK-47 | Redline (Field-Tested)';
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue([]);
      const error = new ProviderError(500, 'Database', 'Error', 'Erro no banco');
      vi.mocked(mockUserRepository.createUser).mockRejectedValue(error);

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith('Erro no banco');
    });

    it('deve tratar erro genérico corretamente', async () => {
      mockContext.message.text = 'AK-47 | Redline (Field-Tested)';
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue([]);
      vi.mocked(mockUserRepository.createUser).mockRejectedValue(new Error('Unexpected'));

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith('Não foi possível prosseguir. Aguarde alguns minutos e tente novamente!');
    });

    it('deve fazer trim do nome da skin', async () => {
      mockContext.message.text = '  AK-47 | Redline (Field-Tested)  ';
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue([]);
      vi.mocked(mockUserRepository.createUser).mockResolvedValue([]);

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).toHaveBeenCalledWith(
        expect.objectContaining({ skin: 'AK-47 | Redline (Field-Tested)' })
      );
    });

    it('deve tratar context.from undefined', async () => {
      mockContext.message.text = 'AK-47 | Redline (Field-Tested)';
      mockContext.from = undefined;
      vi.mocked(mockUserRepository.obtainUserInformation).mockResolvedValue([]);
      vi.mocked(mockUserRepository.createUser).mockResolvedValue([]);

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).toHaveBeenCalledWith({
        first_name: '',
        username: '',
        step: UserStep.DECREASE_THRESHOLD,
        idTelegram: '',
        skin: 'AK-47 | Redline (Field-Tested)'
      });
    });

    it('deve tratar context.message undefined', async () => {
      mockContext.message = undefined;

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('entre 5 e 100 caracteres'));
    });

    it('deve tratar context.message.text undefined', async () => {
      mockContext.message = { text: undefined };

      await handler.execute(mockContext);

      expect(mockUserRepository.createUser).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('entre 5 e 100 caracteres'));
    });
  });
});
