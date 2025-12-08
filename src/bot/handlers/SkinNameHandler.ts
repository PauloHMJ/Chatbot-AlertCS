import { Context } from "grammy";
import { IMessage } from "../interfaces/Message";
import { IUserRepository } from "../interfaces/User";

export class SkinNameHandler implements IMessage {
    step: number;
    private userRepository: IUserRepository;

    constructor(step: number, userRepository: IUserRepository) {
        this.step = step;
        this.userRepository = userRepository;
    }

    public async execute(context: Context): Promise<void> {
        console.log(`teste:::::::>` , context.from)
        const register = await this.userRepository.createUser({
            first_name: context.from?.first_name || '',
            username: context.from?.username || '',
            step: this.step.toString(),
            idTelegram: context.from?.id.toString() || '',
            skin: context.message?.text || ''
        }) 
        
        console.log('User registered::::::>', register);
        
        const skinName = context.message?.text;
        await context.reply(`A skin ${skinName} vai ser monitorada, assim que houver alguma atualização você será notificado(a)!`);
    }
}