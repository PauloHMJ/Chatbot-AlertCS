import { and, eq } from "drizzle-orm";
import { IUser, IUserRepository } from "../interfaces";
import { IDatabase } from "../interfaces/Database";
import { users } from "../infrastructure";
import { withDatabaseErrorHandling } from "../shared";

export class UserRepository implements IUserRepository {
    constructor(private readonly database: IDatabase) { }

    public async getAllUsers(): Promise<{ skinName: string, idTelegram: string, decreaseThreshold: string, increaseThreshold: string }[]> {
        return withDatabaseErrorHandling(
            () => this.database.db.select({
                skinName: users.skin,
                idTelegram: users.idTelegram,
                decreaseThreshold: users.decreaseThreshold,
                increaseThreshold: users.increaseThreshold
            }).from(users),
            'Não foi possível buscar os usuários!'
        );
    }

    public async getUserByTelegramId(idTelegram: string): Promise<{ first_name: string, username: string, step: string, idTelegram: string, skin: string, decreaseThreshold: string, increaseThreshold: string } | null> {
        const user = await withDatabaseErrorHandling(
            () => this.database.db.select().from(users).where(eq(users.idTelegram, idTelegram)).limit(1),
            'Não foi possível buscar o usuário!'
        );

        if (user.length === 0) return null;

        return {
            first_name: user[0].first_name,
            username: user[0].username,
            step: user[0].step,
            idTelegram: user[0].idTelegram,
            skin: user[0].skin,
            decreaseThreshold: user[0].decreaseThreshold,
            increaseThreshold: user[0].increaseThreshold
        };
    }

    public async updateUserStep(idTelegram: string, step: string): Promise<void> {
        await withDatabaseErrorHandling(
            () => this.database.db.update(users).set({ step }).where(eq(users.idTelegram, idTelegram)),
            'Não foi possível atualizar o step do usuário!'
        );
    }

    public async updateUserThreshold(idTelegram: string, field: 'decreaseThreshold' | 'increaseThreshold', value: string): Promise<void> {
        await withDatabaseErrorHandling(
            () => this.database.db.update(users).set({ [field]: value }).where(eq(users.idTelegram, idTelegram)),
            'Não foi possível atualizar o threshold do usuário!'
        );
    }

    public async obtainUserInformation(idTelegram: string, skin: string): Promise<IUser[]> {
        return withDatabaseErrorHandling(
            () => this.database.db.select().from(users).where(
                and(
                    eq(users.idTelegram, idTelegram),
                    eq(users.skin, skin)
                )
            ),
            'Não foi possível realizar a busca no banco!'
        );
    }

    public async createUser(user: IUser): Promise<IUser[]> {
        return withDatabaseErrorHandling(
            () => this.database.db.insert(users).values({
                first_name: user.first_name,
                username: user.username,
                step: user.step,
                idTelegram: user.idTelegram,
                skin: user.skin
            }).returning(),
            'Não foi possível realizar a inserção do usuário no banco!'
        );
    }
}
