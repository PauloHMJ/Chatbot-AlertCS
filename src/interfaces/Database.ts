import { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from '../infrastructure/database/schema/Schema'

export interface IDatabase {
    db: PostgresJsDatabase<typeof schema>;
}