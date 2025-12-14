import { and, eq } from "drizzle-orm";
import { IUser, IUserRepository } from "../interfaces";
import { ProviderError } from "../shared/errors/Error";
import { IDatabase } from "../interfaces/Database";
import { users } from "../infrastructure";

export class UserRepository implements IUserRepository {
    constructor(private readonly database: IDatabase) { }

    public async getAllUsers(): Promise<{ skinName: string, idTelegram: string }[]> {
        try {
            const getUsers = await this.database.db.select({ skinName: users.skin, idTelegram: users.idTelegram }).from(users)

            return getUsers;
        } catch (error) {
            throw new ProviderError(500, 'Database', 'Database Error', 'Não foi possível buscar realizar a busca no banco!')
        }
    }

    public async obtainUserInformation(idTelegram: string, skin: string): Promise<IUser[]> {
        try {
            const user = await this.database.db.select().from(users).where(
                and(
                    eq(users.idTelegram, idTelegram),
                    eq(users.skin, skin)
                )
            );
            return user;
        } catch {
            throw new ProviderError(500, 'Database', 'Database Error', 'Não foi possível realizar a busca no banco!')
        }
    }

    public async createUser(user: IUser): Promise<IUser[]> {
        try {

            const newUser = await this.database.db.insert(users).values({
                first_name: user.first_name,
                username: user.username,
                step: user.step,
                idTelegram: user.idTelegram,
                skin: user.skin
            }).returning();

            return newUser;
        } catch (error) {
            throw new ProviderError(500, 'Database', 'Database Error', 'Não foi possível realizar a inserção do usuario no banco!')
        }
    }
}
