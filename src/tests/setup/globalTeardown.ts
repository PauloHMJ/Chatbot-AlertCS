import postgres from 'postgres';

const DB_NAME = 'alertcs_test';

export default async function globalTeardown() {
  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || '5432';
  const user = process.env.DB_USER || 'alertcs';
  const password = process.env.DB_PASSWORD || 'alertcs123';

  const adminClient = postgres(`postgresql://${user}:${password}@${host}:${port}/postgres`, { max: 1 });

  try {
    await adminClient.unsafe(`
      SELECT pg_terminate_backend(pg_stat_activity.pid)
      FROM pg_stat_activity
      WHERE pg_stat_activity.datname = '${DB_NAME}'
      AND pid <> pg_backend_pid()
    `);

    await adminClient.unsafe(`DROP DATABASE IF EXISTS ${DB_NAME}`);
    console.log(`[Test Teardown] Banco ${DB_NAME} removido`);
  } catch (error) {
    console.error(`[Test Teardown] Erro ao remover banco:`, error);
  } finally {
    await adminClient.end();
  }
}
