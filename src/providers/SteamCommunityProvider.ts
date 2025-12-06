import axios from "axios"

export class SteamCommunityProvider {
    public async fetchSteam(skinName: string, currencyValue: string) {
        try {
            const data = await axios.get(`https://steamcommunity.com/market/priceoverview/?appid=730&currency=${currencyValue}&market_hash_name=${skinName}`);

            return data;
        } catch (error) {
            return { error }
        }
    }
}