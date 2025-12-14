export interface IUser {
    first_name: string;
    username: string;
    step: string;
    idTelegram: string;
    skin: string;
}

export interface IUserRepository {
    getAllUsers(): Promise<{ skinName: string, idTelegram: string }[]>
    obtainUserInformation(idTelegram: string, skin: string): Promise<IUser[]>;
    createUser(user: IUser): Promise<IUser[]>;
}
