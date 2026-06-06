import cron, { ScheduledTask } from "node-cron";

import { AlertRepository } from "../../repositories/AlertRepository";

import { ISteamCommunity } from "../../interfaces/SteamCommunityProvider";

import { IPriceHistoryRepository } from "../../interfaces/PriceHistory";

import {
    IPriceService,
    INotificationService
} from "../../services";

import {
    ProviderError,
    CRON_SCHEDULE,
    DELAY_BETWEEN_REQUESTS_MS,
    MAX_RETRY_ATTEMPTS,
    DEFAULT_DECREASE_THRESHOLD,
    Currency
} from "../../shared";

const HTTP_TOO_MANY_REQUESTS = 429;

const RETRY_DELAY_MULTIPLIER_MS = 10000;

export class CronjobSteam {

    private task: ScheduledTask | null = null;

    constructor(

        private readonly alertRepository: AlertRepository,

        private readonly steamCommunityProvider: ISteamCommunity,

        private readonly priceHistoryRepository: IPriceHistoryRepository,

        private readonly priceService: IPriceService,

        private readonly notificationService: INotificationService

    ) { }

    public start(): void {

        this.task =
            cron.schedule(
                CRON_SCHEDULE,
                () => {
                    this.execute();
                }
            );

        console.log(
            "[CronjobSteam] Iniciado - executando a cada 2 horas"
        );
    }

    public stop(): void {

        if (this.task) {

            this.task.stop();

            console.log(
                "[CronjobSteam] Parado"
            );
        }
    }

    private async execute(): Promise<void> {

        console.log(
            `[CronjobSteam] ${new Date().toISOString()} - Iniciando verificação de preços...`
        );

        const alerts =
            await this.alertRepository.getAllAlerts();

        for (const alert of alerts) {

            await this.processAlert(alert);

            await this.delay(
                DELAY_BETWEEN_REQUESTS_MS
            );
        }

        console.log(
            `[CronjobSteam] ${new Date().toISOString()} - Verificação finalizada`
        );
    }

    private async processAlert(
        alert: {
            idTelegram: string;
            skinName: string;
            decreaseThreshold: string;
            increaseThreshold: string;
            imageUrl?: string | null;
            steamMarketUrl?: string | null;
        }
    ): Promise<void> {

        const priceData =
            await this.fetchWithRetry(
                alert.skinName
            );

        if (!priceData) {
            return;
        }

        const currentPrice =
            this.priceService.parsePrice(
                priceData.lowest_price
            );

        const priceHistory =
            await this.priceHistoryRepository.getPriceHistory(
                alert.idTelegram,
                alert.skinName
            );

        const lastPriceString =
            priceHistory[0]?.price;

        await this.priceHistoryRepository.createPriceHistory({

            skinName:
                alert.skinName,

            price:
                currentPrice.toString(),

            priceFormatted:
                priceData.lowest_price,

            idTelegram:
                alert.idTelegram
        });

        if (!lastPriceString) {
            return;
        }

        const lastPrice =
            parseFloat(lastPriceString);

        const variation =
            this.priceService.calculateVariation(
                currentPrice,
                lastPrice
            );

        console.log(
            `[CronjobSteam] ${alert.skinName}: ${lastPrice} -> ${currentPrice} (${variation.toFixed(2)}%)`
        );

        const decreaseThreshold =
            alert.decreaseThreshold
                ? parseFloat(
                    alert.decreaseThreshold
                )
                : DEFAULT_DECREASE_THRESHOLD;

        const increaseThreshold =
            alert.increaseThreshold
                ? parseFloat(
                    alert.increaseThreshold
                )
                : 0;

        const shouldNotify =
            this.priceService.shouldNotify(
                variation,
                decreaseThreshold,
                increaseThreshold
            );

        if (!shouldNotify) {
            return;
        }

        await this.notificationService.sendPriceAlert({

            idTelegram:
                alert.idTelegram,

            skinName:
                alert.skinName,

            lastPrice,

            currentPrice,

            variation,

            imageUrl:
                alert.imageUrl || undefined,

            steamMarketUrl:
                alert.steamMarketUrl || undefined
        });
    }

    private async fetchWithRetry(
        skin: string,
        attempt = 1
    ): Promise<
        { lowest_price: string }
        | null
    > {

        try {

            const result =
                await this.steamCommunityProvider.fetchSteam(
                    skin,
                    Currency.BRL
                );

            console.log(
                `[CronjobSteam] Preço obtido para: ${skin}`
            );

            return result.data;

        } catch (error: unknown) {

            if (error instanceof ProviderError) {

                const isRateLimited =
                    error.statusCode ===
                    HTTP_TOO_MANY_REQUESTS;

                const canRetry =
                    attempt <
                    MAX_RETRY_ATTEMPTS;

                if (
                    isRateLimited &&
                    canRetry
                ) {

                    const waitTime =
                        attempt *
                        RETRY_DELAY_MULTIPLIER_MS;

                    await this.delay(
                        waitTime
                    );

                    return this.fetchWithRetry(
                        skin,
                        attempt + 1
                    );
                }

                console.error(
                    `[CronjobSteam] Falha ao buscar ${skin}:`,
                    error.message
                );
            }

            return null;
        }
    }

    private delay(
        ms: number
    ): Promise<void> {

        return new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    ms
                )
        );
    }
}