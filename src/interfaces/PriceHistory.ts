import { NewPriceHistory, PriceHistory } from "../infrastructure"

export interface IPriceHistoryRepository {
    getAllPriceHistory(): Promise<{ skinName: string, idTelegram: string }[]>;
    getPriceHistory(idTelegram: string, skin: string): Promise<PriceHistory[]>;
    createPriceHistory(history: NewPriceHistory): Promise<NewPriceHistory[]>
}