export interface IUser {
    first_name: string;
    username: string;
    step: string;
    idTelegram: string;
    skin: string;
}

export interface IUserRepository {
    obtainUserInformation(idTelegram: string, skin: string): Promise<IUser[]>;
    createUser(user: IUser): Promise<IUser[]>;
}
