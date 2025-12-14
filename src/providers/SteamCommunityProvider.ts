import axios, { AxiosError } from "axios"
import { ProviderError } from "../shared/errors/Error";
import { ISteamCommunity } from "../interfaces/SteamCommunityProvider";

export class SteamCommunityProvider implements ISteamCommunity {
    public async fetchSteam(skinName: string, currencyValue: string) {
        try {
            const data = await axios.get(`https://steamcommunity.com/market/priceoverview/?appid=730&currency=${currencyValue}&market_hash_name=${skinName}`);

            return data;
        } catch (error) {
            const statusCode = error instanceof AxiosError ? error.response?.status ?? 503 : 500

            throw new ProviderError(
                statusCode,
                'Steam',
                'Fetch Price Error',
                'Não conseguimos estabelecer uma conexão no momento, tente novamente mais tarde!'
            )
        }
    }
}