import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DecreaseThresholdHandler } from '../../../bot/handlers/DecreaseThresholdHandler';
import { IUserRepository } from '../../../interfaces';
import { ProviderError } from '../../../shared/errors/Error';
import { UserStep } from '../../../shared';

describe('DecreaseThresholdHandler', () => {
  let handler: DecreaseThresholdHandler;
  let mockUserRepository: IUserRepository;
  let mockContext: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockUserRepository = {
      getAllUsers: vi.fn(),
      getUserByTelegramId: vi.fn(),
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
    handler = new DecreaseThresholdHandler(2, mockUserRepository);
  });

  it('deve ter step correto', () => {
    expect(handler.step).toBe(2);
  });

  describe('execute', () => {
    it('deve atualizar threshold com valor válido', async () => {
      mockContext.message.text = '10';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('123', 'decreaseThreshold', '10');
      expect(mockUserRepository.updateUserStep).toHaveBeenCalledWith('123', UserStep.INCREASE_THRESHOLD);
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('Alerta de queda definido para -10%'));
    });

    it('deve aceitar valores decimais', async () => {
      mockContext.message.text = '10.5';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('123', 'decreaseThreshold', '10.5');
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
      expect(mockContext.reply).toHaveBeenCalledWith(expect.stringContaining('entre 1% e 99%'));
    });

    it('deve rejeitar valor acima do máximo', async () => {
      mockContext.message.text = '100';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).not.toHaveBeenCalled();
    });

    it('deve tratar ProviderError corretamente', async () => {
      mockContext.message.text = '10';
      const error = new ProviderError(500, 'Database', 'Error', 'Erro no banco');
      vi.mocked(mockUserRepository.updateUserThreshold).mockRejectedValue(error);

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith('Erro no banco');
    });

    it('deve tratar erro genérico corretamente', async () => {
      mockContext.message.text = '10';
      vi.mocked(mockUserRepository.updateUserThreshold).mockRejectedValue(new Error('Unexpected'));

      await handler.execute(mockContext);

      expect(mockContext.reply).toHaveBeenCalledWith('Não foi possível salvar a configuração. Tente novamente!');
    });

    it('deve fazer trim do input', async () => {
      mockContext.message.text = '  10  ';

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('123', 'decreaseThreshold', '10');
    });

    it('deve tratar context.from undefined', async () => {
      mockContext.message.text = '10';
      mockContext.from = undefined;

      await handler.execute(mockContext);

      expect(mockUserRepository.updateUserThreshold).toHaveBeenCalledWith('', 'decreaseThreshold', '10');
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
  });
});
