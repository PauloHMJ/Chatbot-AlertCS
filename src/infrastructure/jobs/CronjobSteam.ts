import cron, { ScheduledTask } from 'node-cron';
import { IUserReader } from '../../interfaces';
import { ISteamCommunity } from '../../interfaces/SteamCommunityProvider';
import { IPriceHistoryRepository } from '../../interfaces/PriceHistory';
import { IPriceService, INotificationService } from '../../services';
import {
  ProviderError,
  CRON_SCHEDULE,
  DELAY_BETWEEN_REQUESTS_MS,
  MAX_RETRY_ATTEMPTS,
  DEFAULT_DECREASE_THRESHOLD,
  Currency
} from '../../shared';

const HTTP_TOO_MANY_REQUESTS = 429;
const RETRY_DELAY_MULTIPLIER_MS = 10000;

export class CronjobSteam {
  private task: ScheduledTask | null = null;

  constructor(
    private readonly userReader: IUserReader,
    private readonly steamCommunityProvider: ISteamCommunity,
    private readonly priceHistoryRepository: IPriceHistoryRepository,
    private readonly priceService: IPriceService,
    private readonly notificationService: INotificationService
  ) {}

  // CRON_SCHEDULE = '0 */2 * * *' -> executa a cada 2 horas (minuto 0)
  public start(): void {
    this.task = cron.schedule(CRON_SCHEDULE, () => {
      this.execute();
    });

    console.log('[CronjobSteam] Iniciado - executando a cada 2 horas');
  }

  public stop(): void {
    if (this.task) {
      this.task.stop();
      console.log('[CronjobSteam] Parado');
    }
  }

  private async execute(): Promise<void> {
    console.log(`[CronjobSteam] ${new Date().toISOString()} - Iniciando verificação de preços...`);

    const users = await this.userReader.getAllUsers();

    for (const user of users) {
      await this.processUserSkin(user);
      await this.delay(DELAY_BETWEEN_REQUESTS_MS);
    }

    console.log(`[CronjobSteam] ${new Date().toISOString()} - Verificação finalizada`);
  }

  private async processUserSkin(user: {
    skinName: string;
    idTelegram: string;
    decreaseThreshold: string;
    increaseThreshold: string;
  }): Promise<void> {
    const priceData = await this.fetchWithRetry(user.skinName);
    if (!priceData) return;

    const currentPrice = this.priceService.parsePrice(priceData.lowest_price);

    const priceHistory = await this.priceHistoryRepository.getPriceHistory(
      user.idTelegram,
      user.skinName
    );
    const lastPriceString = priceHistory[0]?.price;

    await this.priceHistoryRepository.createPriceHistory({
      skinName: user.skinName,
      price: currentPrice.toString(),
      priceFormatted: priceData.lowest_price,
      idTelegram: user.idTelegram,
    });

    if (!lastPriceString) return;

    const lastPrice = parseFloat(lastPriceString);

    const variation = this.priceService.calculateVariation(currentPrice, lastPrice);

    console.log(`[CronjobSteam] ${user.skinName}: ${lastPrice} -> ${currentPrice} (${variation.toFixed(2)}%)`);

    const decreaseThreshold = user.decreaseThreshold
      ? parseFloat(user.decreaseThreshold)
      : DEFAULT_DECREASE_THRESHOLD;
    const increaseThreshold = user.increaseThreshold
      ? parseFloat(user.increaseThreshold)
      : 0;

    const shouldNotify = this.priceService.shouldNotify(
      variation,
      decreaseThreshold,
      increaseThreshold
    );

    if (shouldNotify) {
      await this.notificationService.sendPriceAlert({
        idTelegram: user.idTelegram,
        skinName: user.skinName,
        lastPrice,
        currentPrice,
        variation,
      });
    }
  }

  private async fetchWithRetry(skin: string, attempt = 1): Promise<{ lowest_price: string } | null> {
    try {
      const result = await this.steamCommunityProvider.fetchSteam(skin, Currency.BRL);
      console.log(`[CronjobSteam] Preço obtido para: ${skin}`);
      return result.data;
    } catch (error: unknown) {
      if (error instanceof ProviderError) {
        const isRateLimited = error.statusCode === HTTP_TOO_MANY_REQUESTS;
        const canRetry = attempt < MAX_RETRY_ATTEMPTS;

        if (isRateLimited && canRetry) {
          const waitTime = attempt * RETRY_DELAY_MULTIPLIER_MS;
          await this.delay(waitTime);
          return this.fetchWithRetry(skin, attempt + 1);
        }

        console.error(`[CronjobSteam] Falha ao buscar ${skin}:`, error.message);
      }

      return null;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
