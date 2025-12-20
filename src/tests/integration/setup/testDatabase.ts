import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres, { Sql } from 'postgres';
import { sql } from 'drizzle-orm';
import * as schema from '../../../infrastructure/database/schema/Schema';
import { IDatabase } from '../../../interfaces/Database';

export class TestDatabase implements IDatabase {
  private client: Sql;
  private drizzleInstance: PostgresJsDatabase<typeof schema>;

  constructor() {
    const connectionString = this.buildConnectionString();
    this.client = postgres(connectionString, { max: 1 });
    this.drizzleInstance = drizzle(this.client, { schema });
  }

  private buildConnectionString(): string {
    const host = process.env.DB_HOST || 'localhost';
    const port = process.env.DB_PORT || '5432';
    const user = process.env.DB_USER || 'alertcs';
    const password = process.env.DB_PASSWORD || 'alertcs123';
    const database = process.env.DB_NAME || 'alertcs_test';

    return `postgresql://${user}:${password}@${host}:${port}/${database}`;
  }

  public get db(): PostgresJsDatabase<typeof schema> {
    return this.drizzleInstance;
  }

  public async cleanDatabase(): Promise<void> {
    await this.drizzleInstance.execute(sql`TRUNCATE TABLE price_history CASCADE`);
    await this.drizzleInstance.execute(sql`TRUNCATE TABLE users CASCADE`);
  }

  public async disconnect(): Promise<void> {
    await this.client.end();
  }
}

let testDbInstance: TestDatabase | null = null;

export const getTestDatabase = (): TestDatabase => {
  if (!testDbInstance) {
    testDbInstance = new TestDatabase();
  }
  return testDbInstance;
};

export const cleanupTestDatabase = async (): Promise<void> => {
  if (testDbInstance) {
    await testDbInstance.cleanDatabase();
  }
};

export const disconnectTestDatabase = async (): Promise<void> => {
  if (testDbInstance) {
    await testDbInstance.disconnect();
    testDbInstance = null;
  }
};
