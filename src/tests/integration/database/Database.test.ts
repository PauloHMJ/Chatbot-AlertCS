import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { sql } from 'drizzle-orm';
import { getTestDatabase, disconnectTestDatabase, cleanupTestDatabase } from '../setup/testDatabase';
import { users, priceHistory } from '../../../infrastructure';

describe('Database Integration', () => {
  let testDb: ReturnType<typeof getTestDatabase>;

  beforeAll(() => {
    testDb = getTestDatabase();
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('conexão', () => {
    it('deve conectar ao banco de dados', async () => {
      const result = await testDb.db.execute(sql`SELECT 1 as test`);
      expect(result).toBeDefined();
    });

    it('deve executar queries', async () => {
      const result = await testDb.db.execute(sql`SELECT NOW() as current_time`);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('tabelas', () => {
    it('deve ter tabela users', async () => {
      const result = await testDb.db.select().from(users).limit(1);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it('deve ter tabela price_history', async () => {
      const result = await testDb.db.select().from(priceHistory).limit(1);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('schema users', () => {
    it('deve ter colunas corretas', async () => {
      const result = await testDb.db.insert(users).values({
        first_name: 'Test',
        username: 'test_user',
        step: 'done',
        idTelegram: 'schema-test-123',
        skin: 'AK-47'
      }).returning();

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('first_name');
      expect(result[0]).toHaveProperty('username');
      expect(result[0]).toHaveProperty('step');
      expect(result[0]).toHaveProperty('idTelegram');
      expect(result[0]).toHaveProperty('skin');
      expect(result[0]).toHaveProperty('decreaseThreshold');
      expect(result[0]).toHaveProperty('increaseThreshold');
      expect(result[0]).toHaveProperty('createdAt');
      expect(result[0]).toHaveProperty('updatedAt');
    });
  });

  describe('schema price_history', () => {
    it('deve ter colunas corretas', async () => {
      const result = await testDb.db.insert(priceHistory).values({
        idTelegram: 'price-test-123',
        price: '100.00',
        priceFormatted: 'R$ 100,00',
        skinName: 'AK-47 | Redline'
      }).returning();

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('id');
      expect(result[0]).toHaveProperty('idTelegram');
      expect(result[0]).toHaveProperty('price');
      expect(result[0]).toHaveProperty('priceFormatted');
      expect(result[0]).toHaveProperty('skinName');
      expect(result[0]).toHaveProperty('createdAt');
      expect(result[0]).toHaveProperty('updatedAt');
    });
  });

  describe('operações CRUD', () => {
    it('deve suportar insert, select e delete', async () => {
      await testDb.db.insert(users).values({
        first_name: 'CRUD Test',
        username: 'crud_test',
        step: 'done',
        idTelegram: 'crud-test-456',
        skin: 'AWP'
      });

      const selectResult = await testDb.db.select().from(users);
      expect(selectResult).toHaveLength(1);
      expect(selectResult[0].first_name).toBe('CRUD Test');

      await testDb.db.delete(users);

      const afterDelete = await testDb.db.select().from(users);
      expect(afterDelete).toHaveLength(0);
    });
  });
});
