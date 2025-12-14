import cron, { ScheduledTask } from 'node-cron';
import { IUserRepository } from '../../interfaces';
import { ISteamCommunity } from '../../interfaces/SteamCommunityProvider';
import { IPriceHistoryRepository } from '../../interfaces/PriceHistory';
import { SteamPriceResponse } from '../../shared/types/SteamPriceResponse';
import { ProviderError } from '../../shared';

export class CronjobSteam {
    private task: ScheduledTask | null = null;
    private readonly schedule = '0 */2 * * *';
    private readonly delayBetweenRequests = 3000;
    private readonly maxRetryAttempts = 3;

    constructor(
        private readonly userRepository: IUserRepository,
        private readonly steamCommunityProvider: ISteamCommunity,
        private readonly priceHistoryRepository: IPriceHistoryRepository
    ) { }

    public start(): void {
        this.task = cron.schedule(this.schedule, () => {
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

        const users = await this.userRepository.getAllUsers();
        const uniqueSkins = [...new Set(users.map((user) => (
            {
                skin: user.skinName, idTelegram: user.idTelegram
            }
        )
        )
        )];

        for (const user of uniqueSkins) {
            const priceData = await this.fetchWithRetry(user.skin);

            if (priceData) {
                await this.priceHistoryRepository.createPriceHistory({
                    skinName: user.skin,
                    price: this.parsePrice(priceData.lowest_price),
                    priceFormatted: priceData.lowest_price,
                    idTelegram: user.idTelegram
                });

                // TODO 2: Buscar último preço salvo para comparar
                // TODO 3: Comparar preços e verificar variação
                // TODO 4: Se houver variação significativa, notificar usuários
            }

            await this.delay(this.delayBetweenRequests);
        }

        console.log(`[CronjobSteam] ${new Date().toISOString()} - Verificação finalizada`);
    }

    private async fetchWithRetry(skin: string, attempt = 1): Promise<SteamPriceResponse | null> {
        try {
            const result = await this.steamCommunityProvider.fetchSteam(skin, '7');
            console.log(`[CronjobSteam] Preço obtido para: ${skin}`);
            return result.data;
        } catch (error: unknown) {
            if (error instanceof ProviderError) {
                const isRateLimited = error.statusCode === 429;
                const canRetry = attempt < this.maxRetryAttempts;

                if (isRateLimited && canRetry) {
                    const waitTime = attempt * 10000;
                    await this.delay(waitTime);
                    return this.fetchWithRetry(skin, attempt + 1);
                }

                console.error(`[CronjobSteam] Falha ao buscar ${skin}:`, error.message);
            }

            return null;
        }

    }

    // TODO 5: Implementar parse do preço "R$ 253,71" -> 253.71
    private parsePrice(priceString: string): string {
        console.log(priceString)
        return '0';
    }
    // TODO 6: Implementar cálculo de variação percentual

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

