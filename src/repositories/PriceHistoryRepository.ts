import { and, eq } from "drizzle-orm";
import { ProviderError } from "../shared/errors/Error";
import { IDatabase } from "../interfaces/Database";
import { NewPriceHistory, PriceHistory, priceHistory } from "../infrastructure";
import { IPriceHistoryRepository } from "../interfaces/PriceHistory";

export class PriceHistoryRepository implements IPriceHistoryRepository {
    constructor(private readonly database: IDatabase) { }

    public async getAllPriceHistory(): Promise<{ skinName: string, idTelegram: string }[]> {
        try {
            const getAllPriceHistory = await this.database.db.select({
                skinName: priceHistory.skinName,
                idTelegram: priceHistory.idTelegram,
                price: priceHistory.price,
                priceFormatted: priceHistory.priceFormatted
            }).from(priceHistory)

            return getAllPriceHistory;
        } catch (error) {
            throw new ProviderError(500, 'Database', 'Database Error', 'Não foi possível realizar a busca!')
        }
    }

    public async getPriceHistory(idTelegram: string, skin: string): Promise<PriceHistory[]> {
        try {
            const getPriceHistory = await this.database.db.select().from(priceHistory).where(
                and(
                    eq(priceHistory.idTelegram, idTelegram),
                    eq(priceHistory.skinName, skin)
                )
            );
            return getPriceHistory;
        } catch {
            throw new ProviderError(500, 'Database', 'Database Error', 'Não foi possível realizar a busca!')
        }
    }

    public async createPriceHistory(history: NewPriceHistory): Promise<NewPriceHistory[]> {
        try {

            const createHistory = await this.database.db.insert(priceHistory).values(history).returning();

            return createHistory;
        } catch (error) {
            throw new ProviderError(500, 'Database', 'Database Error', 'Não foi possível realizar a inserção do usuario!')
        }
    }
}
