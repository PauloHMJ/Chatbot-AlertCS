import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import * as schema from '../../infrastructure/database/schema/Schema';

const DB_NAME = 'alertcs_test';

export default async function globalSetup() {
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || '5432';
  const user = process.env.DB_USER || 'alertcs';
  const password = process.env.DB_PASSWORD || 'alertcs123';

  const adminClient = postgres(`postgresql://${user}:${password}@${host}:${port}/postgres`, { max: 1 });

  try {
    await adminClient.unsafe(`DROP DATABASE IF EXISTS ${DB_NAME}`);
    await adminClient.unsafe(`CREATE DATABASE ${DB_NAME}`);
    console.log(`[Test Setup] Banco ${DB_NAME} criado`);
  } finally {
    await adminClient.end();
  }

  const testClient = postgres(`postgresql://${user}:${password}@${host}:${port}/${DB_NAME}`, { max: 1 });
  const db = drizzle(testClient, { schema });

  try {
    await testClient`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(255) NOT NULL,
        step VARCHAR(255) NOT NULL,
        id_telegram VARCHAR(255) NOT NULL UNIQUE,
        skin VARCHAR(255) NOT NULL DEFAULT '',
        decrease_threshold VARCHAR(10) NOT NULL DEFAULT '',
        increase_threshold VARCHAR(10) NOT NULL DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;

    await testClient`
      CREATE TABLE IF NOT EXISTS price_history (
        id UUID PRIMARY KEY,
        id_telegram VARCHAR(255) NOT NULL,
        current_price DECIMAL(10, 2),
        current_price_formatted VARCHAR(255) NOT NULL DEFAULT 'R$00,00',
        skin_name VARCHAR(255) NOT NULL DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `;

    console.log(`[Test Setup] Tabelas criadas`);
  } finally {
    await testClient.end();
  }
}
