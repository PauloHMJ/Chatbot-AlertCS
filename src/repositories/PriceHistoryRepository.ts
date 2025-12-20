import { and, desc, eq } from "drizzle-orm";
import { IDatabase } from "../interfaces/Database";
import { NewPriceHistory, PriceHistory, priceHistory } from "../infrastructure";
import { IPriceHistoryRepository } from "../interfaces/PriceHistory";
import { withDatabaseErrorHandling } from "../shared";

export class PriceHistoryRepository implements IPriceHistoryRepository {
    constructor(private readonly database: IDatabase) { }

    public async getAllPriceHistory(): Promise<{ skinName: string, idTelegram: string }[]> {
        return withDatabaseErrorHandling(
            () => this.database.db.select({
                skinName: priceHistory.skinName,
                idTelegram: priceHistory.idTelegram,
                price: priceHistory.price,
                priceFormatted: priceHistory.priceFormatted
            }).from(priceHistory),
            'Não foi possível realizar a busca!'
        );
    }

    public async getPriceHistory(idTelegram: string, skin: string): Promise<PriceHistory[]> {
        return withDatabaseErrorHandling(
            () => this.database.db
                .select()
                .from(priceHistory)
                .where(
                    and(
                        eq(priceHistory.idTelegram, idTelegram),
                        eq(priceHistory.skinName, skin)
                    )
                )
                .orderBy(desc(priceHistory.createdAt)),
            'Não foi possível realizar a busca!'
        );
    }

    public async createPriceHistory(history: NewPriceHistory): Promise<NewPriceHistory[]> {
        return withDatabaseErrorHandling(
            () => this.database.db.insert(priceHistory).values(history).returning(),
            'Não foi possível realizar a inserção do histórico!'
        );
    }
}
