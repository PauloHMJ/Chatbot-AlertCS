import { Context } from "grammy";
import { IMessage } from "../interfaces/Message";

export class SkinNameHandler implements IMessage {
    step: number;


    constructor(step: number) {
        this.step = step
    }

    public async execute(context: Context): Promise<void> {
        console.log('GetInfoUser:::::::>', context.from)
        const skinName = context.message?.text;
        await context.reply(`A skin ${skinName} vai ser monitorada, assim que houver alguma atualização você será notificado(a)!`);
    }
}