import { eq } from "drizzle-orm";

import {
    IUser,
    IUserRepository
} from "../interfaces";

import { IDatabase } from "../interfaces/Database";

import { users } from "../infrastructure";

import {
    withDatabaseErrorHandling
} from "../shared";

export class UserRepository
    implements IUserRepository {

    constructor(
        private readonly database: IDatabase
    ) { }

    public async getUserByTelegramId(
        idTelegram: string
    ): Promise<{
        first_name: string,
        username: string,
        step: string,
        idTelegram: string
    } | null> {

        const user =
            await withDatabaseErrorHandling(

                () =>
                    this.database.db
                        .select()
                        .from(users)
                        .where(
                            eq(
                                users.idTelegram,
                                idTelegram
                            )
                        )
                        .limit(1),

                'Não foi possível buscar o usuário!'
            );

        if (user.length === 0) {
            return null;
        }

        return {
            first_name:
                user[0].first_name,

            username:
                user[0].username,

            step:
                user[0].step,

            idTelegram:
                user[0].idTelegram
        };
    }

    public async updateUserStep(
        idTelegram: string,
        step: string
    ): Promise<void> {

        await withDatabaseErrorHandling(

            () =>
                this.database.db
                    .update(users)
                    .set({
                        step
                    })
                    .where(
                        eq(
                            users.idTelegram,
                            idTelegram
                        )
                    ),

            'Não foi possível atualizar o step do usuário!'
        );
    }

    public async createUser(
        user: IUser
    ): Promise<IUser[]> {

        return withDatabaseErrorHandling(

            () =>
                this.database.db
                    .insert(users)
                    .values({

                        first_name:
                            user.first_name,

                        username:
                            user.username,

                        step:
                            user.step,

                        idTelegram:
                            user.idTelegram
                    })
                    .returning(),

            'Não foi possível realizar a inserção do usuário!'
        );
    }
}