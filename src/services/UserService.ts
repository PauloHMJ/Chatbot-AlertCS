import { IUser, IUserRepository } from '../interfaces';

export class UserService {
    constructor(private readonly userRepository: IUserRepository) {}

    public async getUserInfo(idTelegram: string, skin: string): Promise<IUser[]> {
        return this.userRepository.obtainUserInformation(idTelegram, skin);
    }

    public async createUser(user: IUser): Promise<IUser[]> {
        return this.userRepository.createUser(user);
    }
}
