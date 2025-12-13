import { Context } from "grammy";

export interface IMessage {
    step: number;
    execute(context: Context): Promise<void>;
}
