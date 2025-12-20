import { Bot } from 'grammy';
import { Database } from '../infrastructure';
import { UserRepository } from '../repositories';
import { PriceHistoryRepository } from '../repositories/PriceHistoryRepository';
import { SteamCommunityProvider } from '../providers';
import { PriceService, NotificationService, TelegramChannel } from '../services';
import { CronjobSteam } from '../infrastructure/jobs';
import { IUserRepository } from '../interfaces';
import { IPriceHistoryRepository } from '../interfaces/PriceHistory';
import { ISteamCommunity } from '../interfaces/SteamCommunityProvider';
import { IPriceService, INotificationService } from '../services';

export class Container {
  private database: Database;
  private userRepository: IUserRepository;
  private priceHistoryRepository: IPriceHistoryRepository;
  private steamProvider: ISteamCommunity;
  private priceService: IPriceService;
  private notificationService: INotificationService;

  constructor(private readonly bot: Bot) {
    this.database = Database.getInstance();
    this.userRepository = new UserRepository(this.database);
    this.priceHistoryRepository = new PriceHistoryRepository(this.database);
    this.steamProvider = new SteamCommunityProvider();
    this.priceService = new PriceService();

    const telegramChannel = new TelegramChannel(this.bot);
    this.notificationService = new NotificationService([telegramChannel]);
  }

  public getUserRepository(): IUserRepository {
    return this.userRepository;
  }

  public getPriceService(): IPriceService {
    return this.priceService;
  }

  public getNotificationService(): INotificationService {
    return this.notificationService;
  }

  public createCronjobSteam(): CronjobSteam {
    return new CronjobSteam(
      this.userRepository,
      this.steamProvider,
      this.priceHistoryRepository,
      this.priceService,
      this.notificationService
    );
  }
}
