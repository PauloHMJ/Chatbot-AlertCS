import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres, { Sql } from 'postgres'
import * as schema from './schema/Schema'
import { IDatabase } from '../../interfaces/Database'

export class Database implements IDatabase {
  private static instance: Database
  private client: Sql
  private drizzleInstance: PostgresJsDatabase<typeof schema>

  private constructor() {
    const connectionString = this.buildConnectionString()
    this.client = postgres(connectionString)
    this.drizzleInstance = drizzle(this.client, { schema })
  }

  private buildConnectionString(): string {
    const host = process.env.DB_HOST || 'localhost'
    const port = process.env.DB_PORT || '5432'
    const user = process.env.DB_USER || 'alertcs'
    const password = process.env.DB_PASSWORD || 'alertcs123'
    const database = process.env.DB_NAME || 'alertcs'

    return `postgresql://${user}:${password}@${host}:${port}/${database}`
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database()
    }
    return Database.instance
  }

  public get db(): PostgresJsDatabase<typeof schema> {
    return this.drizzleInstance
  }

  public get sql(): Sql {
    return this.client
  }

  public async disconnect(): Promise<void> {
    await this.client.end()
  }
}
