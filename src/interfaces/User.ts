/**
 * Interfaces de Usuário
 *
 * SOLID: Interface Segregation Principle (ISP)
 */

export interface IUser {
    first_name: string;
    username: string;
    step: string;
    idTelegram: string;
}

/*
 * Apenas informações do usuário
 */
export interface IUserReader {

    getUserByTelegramId(
        idTelegram: string
    ): Promise<IUser | null>;
}

/*
 * Escrita de usuário
 */
export interface IUserWriter {

    createUser(
        user: IUser
    ): Promise<IUser[]>;

    updateUserStep(
        idTelegram: string,
        step: string
    ): Promise<void>;
}

/*
 * Interface completa
 */
export interface IUserRepository
    extends IUserReader,
        IUserWriter {}