import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { CronjobSteam } from '../../../infrastructure/jobs/CronjobSteam';
import { IUserReader } from '../../../interfaces';
import { ISteamCommunity } from '../../../interfaces/SteamCommunityProvider';
import { IPriceHistoryRepository } from '../../../interfaces/PriceHistory';
import { IPriceService, INotificationService } from '../../../services';
import { ProviderError } from '../../../shared/errors/Error';

const mockSchedule = vi.fn();
const mockStop = vi.fn();

vi.mock('node-cron', () => ({
  default: {
    schedule: (expression: string, callback: () => void) => {
      mockSchedule(expression, callback);
      return { stop: mockStop };
    }
  }
}));

describe('CronjobSteam', () => {
  let cronjob: CronjobSteam;
  let mockUserReader: IUserReader;
  let mockSteamProvider: ISteamCommunity;
  let mockPriceHistoryRepository: IPriceHistoryRepository;
  let mockPriceService: IPriceService;
  let mockNotificationService: INotificationService;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    mockUserReader = {
      getAllUsers: vi.fn().mockResolvedValue([]),
      getUserByTelegramId: vi.fn(),
      obtainUserInformation: vi.fn()
    };

    mockSteamProvider = {
      fetchSteam: vi.fn().mockResolvedValue({ data: { lowest_price: 'R$ 100,00' } })
    };

    mockPriceHistoryRepository = {
      getAllPriceHistory: vi.fn(),
      getPriceHistory: vi.fn().mockResolvedValue([]),
      createPriceHistory: vi.fn().mockResolvedValue([])
    };

    mockPriceService = {
      parsePrice: vi.fn().mockReturnValue(100),
      calculateVariation: vi.fn().mockReturnValue(0),
      shouldNotify: vi.fn().mockReturnValue(false)
    };

    mockNotificationService = {
      sendPriceAlert: vi.fn().mockResolvedValue(true)
    };

    cronjob = new CronjobSteam(
      mockUserReader,
      mockSteamProvider,
      mockPriceHistoryRepository,
      mockPriceService,
      mockNotificationService
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('start', () => {
    it('deve iniciar o cron job', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      cronjob.start();

      expect(mockSchedule).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Iniciado'));
      consoleSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('deve parar o cron job quando existe task', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      cronjob.start();

      cronjob.stop();

      expect(mockStop).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Parado'));
      consoleSpy.mockRestore();
    });

    it('não deve fazer nada quando task não existe', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      cronjob.stop();

      expect(mockStop).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('execute (via callback do cron)', () => {
    it('deve processar usuários e salvar histórico de preços', async () => {
      const users = [
        { skinName: 'AK-47 | Redline', idTelegram: '123', decreaseThreshold: '10', increaseThreshold: '15' }
      ];
      vi.mocked(mockUserReader.getAllUsers).mockResolvedValue(users);

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      cronjob.start();

      const executeCallback = mockSchedule.mock.calls[0][1];
      await executeCallback();
      await vi.runAllTimersAsync();

      expect(mockSteamProvider.fetchSteam).toHaveBeenCalledWith('AK-47 | Redline', '7');
      expect(mockPriceHistoryRepository.createPriceHistory).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('deve notificar quando shouldNotify retorna true', async () => {
      const users = [
        { skinName: 'AK-47 | Redline', idTelegram: '123', decreaseThreshold: '10', increaseThreshold: '15' }
      ];
      vi.mocked(mockUserReader.getAllUsers).mockResolvedValue(users);
      vi.mocked(mockPriceHistoryRepository.getPriceHistory).mockResolvedValue([{ price: '110' }] as any);
      vi.mocked(mockPriceService.calculateVariation).mockReturnValue(-10);
      vi.mocked(mockPriceService.shouldNotify).mockReturnValue(true);

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      cronjob.start();

      const executeCallback = mockSchedule.mock.calls[0][1];
      await executeCallback();
      await vi.runAllTimersAsync();

      expect(mockNotificationService.sendPriceAlert).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('não deve notificar quando shouldNotify retorna false', async () => {
      const users = [
        { skinName: 'AK-47 | Redline', idTelegram: '123', decreaseThreshold: '10', increaseThreshold: '15' }
      ];
      vi.mocked(mockUserReader.getAllUsers).mockResolvedValue(users);
      vi.mocked(mockPriceHistoryRepository.getPriceHistory).mockResolvedValue([{ price: '100' }] as any);
      vi.mocked(mockPriceService.shouldNotify).mockReturnValue(false);

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      cronjob.start();

      const executeCallback = mockSchedule.mock.calls[0][1];
      await executeCallback();
      await vi.runAllTimersAsync();

      expect(mockNotificationService.sendPriceAlert).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('não deve calcular variação quando não há histórico anterior', async () => {
      const users = [
        { skinName: 'AK-47 | Redline', idTelegram: '123', decreaseThreshold: '10', increaseThreshold: '15' }
      ];
      vi.mocked(mockUserReader.getAllUsers).mockResolvedValue(users);
      vi.mocked(mockPriceHistoryRepository.getPriceHistory).mockResolvedValue([]);

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      cronjob.start();

      const executeCallback = mockSchedule.mock.calls[0][1];
      await executeCallback();
      await vi.runAllTimersAsync();

      expect(mockPriceService.calculateVariation).not.toHaveBeenCalled();
      expect(mockNotificationService.sendPriceAlert).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('deve usar DEFAULT_DECREASE_THRESHOLD quando não definido', async () => {
      const users = [
        { skinName: 'AK-47 | Redline', idTelegram: '123', decreaseThreshold: '', increaseThreshold: '' }
      ];
      vi.mocked(mockUserReader.getAllUsers).mockResolvedValue(users);
      vi.mocked(mockPriceHistoryRepository.getPriceHistory).mockResolvedValue([{ price: '100' }] as any);

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      cronjob.start();

      const executeCallback = mockSchedule.mock.calls[0][1];
      await executeCallback();
      await vi.runAllTimersAsync();

      expect(mockPriceService.shouldNotify).toHaveBeenCalledWith(expect.any(Number), 5, 0);
      consoleSpy.mockRestore();
    });
  });

  describe('fetchWithRetry', () => {
    it('deve retornar null quando fetch falha', async () => {
      const users = [
        { skinName: 'AK-47 | Redline', idTelegram: '123', decreaseThreshold: '10', increaseThreshold: '15' }
      ];
      vi.mocked(mockUserReader.getAllUsers).mockResolvedValue(users);
      vi.mocked(mockSteamProvider.fetchSteam).mockRejectedValue(
        new ProviderError(500, 'Steam', 'Error', 'Erro')
      );

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      cronjob.start();

      const executeCallback = mockSchedule.mock.calls[0][1];
      await executeCallback();
      await vi.runAllTimersAsync();

      expect(mockPriceHistoryRepository.createPriceHistory).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('deve fazer retry em caso de rate limit (429)', async () => {
      const users = [
        { skinName: 'AK-47 | Redline', idTelegram: '123', decreaseThreshold: '10', increaseThreshold: '15' }
      ];
      vi.mocked(mockUserReader.getAllUsers).mockResolvedValue(users);

      let callCount = 0;
      vi.mocked(mockSteamProvider.fetchSteam).mockImplementation(async () => {
        callCount++;
        if (callCount === 1) {
          throw new ProviderError(429, 'Steam', 'Rate Limited', 'Too many requests');
        }
        return { data: { lowest_price: 'R$ 100,00' } };
      });

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      cronjob.start();

      const executeCallback = mockSchedule.mock.calls[0][1];
      await executeCallback();
      await vi.runAllTimersAsync();

      expect(mockSteamProvider.fetchSteam).toHaveBeenCalledTimes(2);
      consoleSpy.mockRestore();
    });
  });
});
