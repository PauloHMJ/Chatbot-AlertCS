import { Bot } from 'grammy';

import { Database } from '../infrastructure';

import { UserRepository } from '../repositories/UserRepository';
import { AlertRepository } from '../repositories/AlertRepository';
import { PriceHistoryRepository } from '../repositories/PriceHistoryRepository';

import { SteamCommunityProvider } from '../providers';

import {
  PriceService,
  NotificationService,
  TelegramChannel
} from '../services';

import { CronjobSteam } from '../infrastructure/jobs';

import { IUserRepository } from '../interfaces';
import { IPriceHistoryRepository } from '../interfaces/PriceHistory';
import { ISteamCommunity } from '../interfaces/SteamCommunityProvider';
import {
  IPriceService,
  INotificationService
} from '../services';

export class Container {

  private readonly database: Database;

  private readonly userRepository: IUserRepository;

  private readonly alertRepository: AlertRepository;

  private readonly priceHistoryRepository: IPriceHistoryRepository;

  private readonly steamProvider: ISteamCommunity;

  private readonly priceService: IPriceService;

  private readonly notificationService: INotificationService;

  constructor(
    private readonly bot: Bot
  ) {

    this.database =
      Database.getInstance();

    this.userRepository =
      new UserRepository(
        this.database
      );

    this.alertRepository =
      new AlertRepository(
        this.database
      );

    this.priceHistoryRepository =
      new PriceHistoryRepository(
        this.database
      );

    this.steamProvider =
      new SteamCommunityProvider();

    this.priceService =
      new PriceService();

    const telegramChannel =
      new TelegramChannel(
        this.bot
      );

    this.notificationService =
      new NotificationService([
        telegramChannel
      ]);
  }

  public getUserRepository(): IUserRepository {

    return this.userRepository;
  }

  public getAlertRepository(): AlertRepository {

    return this.alertRepository;
  }

  public getPriceService(): IPriceService {

    return this.priceService;
  }

  public getNotificationService(): INotificationService {

    return this.notificationService;
  }

  public createCronjobSteam(): CronjobSteam {

    return new CronjobSteam(
      this.alertRepository,
      this.steamProvider,
      this.priceHistoryRepository,
      this.priceService,
      this.notificationService
    );
  }
}