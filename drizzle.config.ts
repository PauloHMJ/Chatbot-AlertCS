import { defineConfig } from 'drizzle-kit'
import 'dotenv/config'

export default defineConfig({
  schema: './src/infrastructure/database/schema/index.ts',
  out: './src/infrastructure/database/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'alertcs',
    password: process.env.DB_PASSWORD || 'alertcs123',
    database: process.env.DB_NAME || 'alertcs',
    ssl: false,
  },
  verbose: true,
  strict: true,
})
