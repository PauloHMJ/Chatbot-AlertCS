import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import { PriceHistoryRepository } from '../../../repositories/PriceHistoryRepository';
import { UserRepository } from '../../../repositories/UserRepository';
import { getTestDatabase, cleanupTestDatabase, disconnectTestDatabase } from '../setup/testDatabase';
import { UserStep } from '../../../shared';

describe('PriceHistoryRepository Integration', () => {
  let priceHistoryRepository: PriceHistoryRepository;
  let userRepository: UserRepository;

  beforeAll(() => {
    const testDb = getTestDatabase();
    priceHistoryRepository = new PriceHistoryRepository(testDb);
    userRepository = new UserRepository(testDb);
  });

  beforeEach(async () => {
    await cleanupTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  describe('createPriceHistory', () => {
    it('deve criar novo registro de histórico de preços', async () => {
      const history = {
        skinName: 'AK-47 | Redline',
        price: '150.50',
        priceFormatted: 'R$ 150,50',
        idTelegram: '123'
      };

      const result = await priceHistoryRepository.createPriceHistory(history);

      expect(result).toHaveLength(1);
      expect(result[0].skinName).toBe('AK-47 | Redline');
      expect(result[0].priceFormatted).toBe('R$ 150,50');
    });

    it('deve gerar id e timestamps automaticamente', async () => {
      const history = {
        skinName: 'AWP | Dragon Lore',
        price: '5000',
        priceFormatted: 'R$ 5.000,00',
        idTelegram: '456'
      };

      const result = await priceHistoryRepository.createPriceHistory(history);

      expect(result[0].id).toBeDefined();
      expect(result[0].createdAt).toBeDefined();
    });
  });

  describe('getPriceHistory', () => {
    it('deve retornar histórico ordenado por data decrescente', async () => {
      await priceHistoryRepository.createPriceHistory({
        skinName: 'AK-47 | Redline',
        price: '100',
        priceFormatted: 'R$ 100,00',
        idTelegram: '123'
      });

      await new Promise(resolve => setTimeout(resolve, 10));

      await priceHistoryRepository.createPriceHistory({
        skinName: 'AK-47 | Redline',
        price: '110',
        priceFormatted: 'R$ 110,00',
        idTelegram: '123'
      });

      const result = await priceHistoryRepository.getPriceHistory('123', 'AK-47 | Redline');

      expect(result).toHaveLength(2);
      expect(result[0].price).toBe('110.00');
      expect(result[1].price).toBe('100.00');
    });

    it('deve retornar vazio quando não há histórico', async () => {
      const result = await priceHistoryRepository.getPriceHistory('999', 'Skin Inexistente');

      expect(result).toEqual([]);
    });

    it('deve filtrar por idTelegram e skinName', async () => {
      await priceHistoryRepository.createPriceHistory({
        skinName: 'AK-47 | Redline',
        price: '100',
        priceFormatted: 'R$ 100,00',
        idTelegram: '123'
      });
      await priceHistoryRepository.createPriceHistory({
        skinName: 'AWP | Asiimov',
        price: '200',
        priceFormatted: 'R$ 200,00',
        idTelegram: '123'
      });
      await priceHistoryRepository.createPriceHistory({
        skinName: 'AK-47 | Redline',
        price: '150',
        priceFormatted: 'R$ 150,00',
        idTelegram: '456'
      });

      const result = await priceHistoryRepository.getPriceHistory('123', 'AK-47 | Redline');

      expect(result).toHaveLength(1);
      expect(result[0].price).toBe('100.00');
    });
  });

  describe('getAllPriceHistory', () => {
    it('deve retornar todo o histórico de preços', async () => {
      await priceHistoryRepository.createPriceHistory({
        skinName: 'AK-47 | Redline',
        price: '100',
        priceFormatted: 'R$ 100,00',
        idTelegram: '123'
      });
      await priceHistoryRepository.createPriceHistory({
        skinName: 'AWP | Dragon Lore',
        price: '5000',
        priceFormatted: 'R$ 5.000,00',
        idTelegram: '456'
      });

      const result = await priceHistoryRepository.getAllPriceHistory();

      expect(result).toHaveLength(2);
    });

    it('deve retornar lista vazia quando não há registros', async () => {
      const result = await priceHistoryRepository.getAllPriceHistory();

      expect(result).toEqual([]);
    });
  });

  describe('fluxo completo de monitoramento', () => {
    it('deve registrar múltiplos preços para mesma skin', async () => {
      await userRepository.createUser({
        first_name: 'John',
        username: 'john',
        step: UserStep.DONE,
        idTelegram: '123',
        skin: 'AK-47 | Redline'
      });

      const prices = ['100', '95', '90', '85'];
      for (const price of prices) {
        await priceHistoryRepository.createPriceHistory({
          skinName: 'AK-47 | Redline',
          price,
          priceFormatted: `R$ ${price},00`,
          idTelegram: '123'
        });
      }

      const history = await priceHistoryRepository.getPriceHistory('123', 'AK-47 | Redline');

      expect(history).toHaveLength(4);
    });
  });
});
