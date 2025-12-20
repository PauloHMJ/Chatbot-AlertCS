import { describe, it, expect, beforeAll, beforeEach, afterAll, vi, afterEach } from 'vitest';
import nock from 'nock';
import { CronjobSteam } from '../../../infrastructure/jobs/CronjobSteam';
import { UserRepository } from '../../../repositories/UserRepository';
import { PriceHistoryRepository } from '../../../repositories/PriceHistoryRepository';
import { SteamCommunityProvider } from '../../../providers/SteamCommunityProvider';
import { PriceService, NotificationService } from '../../../services';
import { getTestDatabase, cleanupTestDatabase, disconnectTestDatabase } from '../setup/testDatabase';
import { UserStep } from '../../../shared';

describe('CronjobSteam Integration', () => {
  let cronjob: CronjobSteam;
  let userRepository: UserRepository;
  let priceHistoryRepository: PriceHistoryRepository;
  let steamProvider: SteamCommunityProvider;
  let priceService: PriceService;
  let notificationService: NotificationService;
  let mockChannel: any;

  const steamApiUrl = 'https://steamcommunity.com';

  beforeAll(() => {
    const testDb = getTestDatabase();
    userRepository = new UserRepository(testDb);
    priceHistoryRepository = new PriceHistoryRepository(testDb);
    steamProvider = new SteamCommunityProvider();
    priceService = new PriceService();

    mockChannel = { send: vi.fn().mockResolvedValue(true) };
    notificationService = new NotificationService([mockChannel]);

    cronjob = new CronjobSteam(
      userRepository,
      steamProvider,
      priceHistoryRepository,
      priceService,
      notificationService
    );
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
    vi.clearAllMocks();
    nock.cleanAll();
  });

  afterEach(() => {
    nock.cleanAll();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('start e stop', () => {
    it('deve iniciar o cron job', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      cronjob.start();

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Iniciado'));
      cronjob.stop();
      consoleSpy.mockRestore();
    });

    it('deve parar o cron job', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      cronjob.start();
      cronjob.stop();

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Parado'));
      consoleSpy.mockRestore();
    });
  });

  describe('processamento de usuários', () => {
    it('deve buscar preço e salvar histórico', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('123', 'decreaseThreshold', '10');

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(200, {
          success: true,
          lowest_price: 'R$ 150,00'
        });

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      await (cronjob as any).execute();

      const history = await priceHistoryRepository.getPriceHistory('123', 'AK-47 | Redline');
      expect(history).toHaveLength(1);
      expect(history[0].price).toBe('150.00');

      consoleSpy.mockRestore();
    });

    it('deve notificar quando preço cai abaixo do threshold', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('123', 'decreaseThreshold', '5');

      await priceHistoryRepository.createPriceHistory({
        skinName: 'AK-47 | Redline',
        price: '100',
        priceFormatted: 'R$ 100,00',
        idTelegram: '123'
      });

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(200, {
          success: true,
          lowest_price: 'R$ 90,00'
        });

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      await (cronjob as any).execute();

      expect(mockChannel.send).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('não deve notificar quando variação está dentro do threshold', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('123', 'decreaseThreshold', '10');

      await priceHistoryRepository.createPriceHistory({
        skinName: 'AK-47 | Redline',
        price: '100',
        priceFormatted: 'R$ 100,00',
        idTelegram: '123'
      });

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(200, {
          success: true,
          lowest_price: 'R$ 98,00'
        });

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      await (cronjob as any).execute();

      expect(mockChannel.send).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('deve processar múltiplos usuários', async () => {
      await userRepository.createUser({
        first_name: 'User1',
        username: 'user1',
        step: UserStep.DONE,
        idTelegram: '111',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('111', 'decreaseThreshold', '5');

      await userRepository.createUser({
        first_name: 'User2',
        username: 'user2',
        step: UserStep.DONE,
        idTelegram: '222',
        skin: 'AWP | Asiimov'
      });
      await userRepository.updateUserThreshold('222', 'decreaseThreshold', '5');

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .times(2)
        .reply(200, {
          success: true,
          lowest_price: 'R$ 100,00'
        });

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      await (cronjob as any).execute();

      const history1 = await priceHistoryRepository.getPriceHistory('111', 'AK-47 | Redline');
      const history2 = await priceHistoryRepository.getPriceHistory('222', 'AWP | Asiimov');

      expect(history1).toHaveLength(1);
      expect(history2).toHaveLength(1);

      consoleSpy.mockRestore();
    });
  });

  describe('tratamento de erros', () => {
    it('não deve salvar histórico quando API falha', async () => {
      await userRepository.createUser({
        first_name: 'User1',
        username: 'user1',
        step: UserStep.DONE,
        idTelegram: '111',
        skin: 'AK-47 | Redline'
      });
      await userRepository.updateUserThreshold('111', 'decreaseThreshold', '5');

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(500, 'Internal Server Error');

      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      await (cronjob as any).execute();

      consoleSpy.mockRestore();
      consoleErrorSpy.mockRestore();

      const history = await priceHistoryRepository.getPriceHistory('111', 'AK-47 | Redline');
      expect(history).toHaveLength(0);
    });
  });
});
