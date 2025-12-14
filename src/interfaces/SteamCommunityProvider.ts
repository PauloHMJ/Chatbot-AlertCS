import { AxiosResponse } from "axios";

export interface ISteamCommunity {
    fetchSteam(skinName: string, currencyValue: string): Promise<AxiosResponse>
}