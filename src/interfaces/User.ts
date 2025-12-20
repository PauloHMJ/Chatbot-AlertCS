/**
 * Interfaces de Usuário
 *
 * SOLID: Interface Segregation Principle (ISP) - APLICADO!
 *
 * ANTES: Uma interface gigante com 6 métodos
 * PROBLEMA: Classes dependiam de métodos que não usavam
 *
 * AGORA: Interfaces segregadas por responsabilidade
 * - IUserReader: apenas leitura
 * - IUserWriter: apenas escrita
 * - IUserRepository: combina ambas (para quem precisa de tudo)
 *
 * BENEFÍCIO: CronjobSteam só depende de IUserReader
 *            Se mudar IUserWriter, CronjobSteam não é afetado!
 */

export interface IUser {
    first_name: string;
    username: string;
    step: string;
    idTelegram: string;
    skin: string;
    decreaseThreshold?: string;
    increaseThreshold?: string;
}

export interface IUserWithThresholds {
    skinName: string;
    idTelegram: string;
    decreaseThreshold: string;
    increaseThreshold: string;
}

/**
 * Interface para LEITURA de usuários
 * Usada por: CronjobSteam, MessageHandlerRegistry, UserService
 */
export interface IUserReader {
    getAllUsers(): Promise<IUserWithThresholds[]>;
    getUserByTelegramId(idTelegram: string): Promise<IUser | null>;
    obtainUserInformation(idTelegram: string, skin: string): Promise<IUser[]>;
}

/**
 * Interface para ESCRITA de usuários
 * Usada por: Handlers (SkinNameHandler, DecreaseThresholdHandler, etc)
 */
export interface IUserWriter {
    createUser(user: IUser): Promise<IUser[]>;
    updateUserStep(idTelegram: string, step: string): Promise<void>;
    updateUserThreshold(idTelegram: string, field: 'decreaseThreshold' | 'increaseThreshold', value: string): Promise<void>;
}

/**
 * Interface completa - combina leitura e escrita
 * Usada quando precisa de ambas operações
 */
export interface IUserRepository extends IUserReader, IUserWriter {}
