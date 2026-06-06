import { IUser, IUserRepository } from '../interfaces';

export class UserService {

    constructor(
        private readonly userRepository: IUserRepository
    ) {}

    public async createUser(
        user: IUser
    ): Promise<IUser[]> {

        return this.userRepository.createUser(
            user
        );
    }
}