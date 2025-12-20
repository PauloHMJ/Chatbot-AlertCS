import { describe, it, expect, beforeEach, vi } from 'vitest';
import { IncreaseThresholdHandler } from '../../../bot/handlers/IncreaseThresholdHandler';
import { IUserRepository } from '../../../interfaces';
import { ProviderError } from '../../../shared/errors/Error';
import { UserStep } from '../../../shared';

describe('IncreaseThresholdHandler', () => {
  let handler: IncreaseThresholdHandler;
  let mockUserRepository: IUserRepository;
  let mockContext: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUserRepository = {
      getAllUsers: vi.fn(),
      getUserByTelegramId: vi.fn().mockResolvedValue({
        first_name: 'John',
        username: 'john_doe',
        step: 'done',
        idTelegram: '123',
        skin: 'AK-47 | Redline',
        decreaseThreshold: '10',
        increaseThreshold: '15'
      }),
      updateUserStep: vi.fn().mockResolvedValue(undefined),
      updateUserThreshold: vi.fn().mockResolvedValue(undefined),
      obtainUserInformation: vi.fn(),
      createUser: vi.fn()
    };
    mockContext = {
      message: { text: '' },
      from: { id: 123 },
      reply: vi.fn().mockResolvedValue({})
    };
    handler = new IncreaseThresholdHandler(3, mockUserRepository);
  });

  it('deve ter step correto', () => {
    expect(handler.step).toBe(3);
  });

  describe('execute', () => {
    it('deve atualizar threshold e mostrar resumo com valor válido', async () => {
      mockContext.message.text = '15';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('123', 'increaseThreshold', '15');
      expect(mockUserRepository.updateUserStep).toHaveBeenCalledWith('123', UserStep.DONE);
      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('Configuração completa!'),
        { parse_mode: 'Markdown' }
      );
    });

    it('deve mostrar resumo com informações do usuário', async () => {
      mockContext.message.text = '15';

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('AK-47 | Redline'),
        expect.any(Object)
      );
      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('-10%'),
        expect.any(Object)
      );
    });

    it('deve aceitar valores decimais', async () => {
      mockContext.message.text = '15.5';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('123', 'increaseThreshold', '15.5');
    });

    it('deve rejeitar texto não numérico', async () => {
      mockContext.message.text = 'abc';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('número válido'));
    });

    it('deve rejeitar valor abaixo do mínimo', async () => {
      mockContext.message.text = '0';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).not.toHaveBeenCalled();
    });

    it('deve rejeitar valor acima do máximo', async () => {
      mockContext.message.text = '100';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).not.toHaveBeenCalled();
    });

    it('deve tratar ProviderError corretamente', async () => {
      mockContext.message.text = '15';
      const error = new ProviderError(500, 'Database', 'Error', 'Erro no banco');
      vi.mocked(mockUserRepository.updateUserThreshold).mockRejectedValue(error);

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith('Erro no banco');
    });

    it('deve tratar erro genérico corretamente', async () => {
      mockContext.message.text = '15';
      vi.mocked(mockUserRepository.updateUserThreshold).mockRejectedValue(new Error('Unexpected'));

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith('Não foi possível salvar a configuração. Tente novamente!');
    });

    it('deve fazer trim do input', async () => {
      mockContext.message.text = '  15  ';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('123', 'increaseThreshold', '15');
    });

    it('deve tratar context.from undefined', async () => {
      mockContext.message.text = '15';
      mockContext.from = undefined;

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('', 'increaseThreshold', '15');
    });

    it('deve tratar context.message undefined', async () => {
      mockContext.message = undefined;

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('número válido'));
    });

    it('deve tratar context.message.text undefined', async () => {
      mockContext.message = { text: undefined };

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).not.toHaveBeenCalled();
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('número válido'));
    });

    it('deve tratar usuário não encontrado ao mostrar resumo', async () => {
      mockContext.message.text = '15';
      vi.mocked(mockUserRepository.getUserByTelegramId).mockResolvedValue(null);

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith(
        expect.stringContaining('Skin: undefined'),
        expect.any(Object)
      );
    });
  });
});
