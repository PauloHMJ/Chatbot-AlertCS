import { and, eq } from "drizzle-orm";
import { Database } from "../../core/database";
import { users } from "../../core/database/schema/Schema";
import { IUser, IUserRepository } from "../interfaces/User";

export class UserRepository implements IUserRepository {
    private database: Database;

    constructor() {
        this.database = Database.getInstance();
    }

    public async obtainUserInformation(idTelegram: string, skin: string): Promise<IUser[]> {
        const user = await this.database.db.select().from(users).where(
            and(
                eq(users.idTelegram, idTelegram),
                eq(users.skin, skin)
            )
        );
        return user;
    }

    public async createUser(user: IUser): Promise<IUser[]> {
        const newUser = await this.database.db.insert(users).values({
            first_name: user.first_name,
            username: user.username,
            step: user.step,
            idTelegram: user.idTelegram,
            skin: user.skin
        }).returning();

        return newUser;
    }
}