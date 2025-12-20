import { describe, it, expect, beforeEach } from 'vitest';
import { PriceService } from '../../../services/PriceService';

describe('PriceService', () => {
  let priceService: PriceService;

  beforeEach(() => {
    priceService = new PriceService();
  });

  describe('parsePrice', () => {
    it('deve converter preço brasileiro simples', () => {
      expect(priceService.parsePrice('R$ 100,00')).toBe(100);
    });

    it('deve converter preço com milhares', () => {
      expect(priceService.parsePrice('R$ 1.253,71')).toBe(1253.71);
    });

    it('deve converter preço com centavos', () => {
      expect(priceService.parsePrice('R$ 99,99')).toBe(99.99);
    });

    it('deve converter preço sem espaço após R$', () => {
      expect(priceService.parsePrice('R$50,00')).toBe(50);
    });

    it('deve converter preços grandes', () => {
      expect(priceService.parsePrice('R$ 10.500,00')).toBe(10500);
    });
  });

  describe('calculateVariation', () => {
    it('deve calcular aumento de 10%', () => {
      const variation = priceService.calculateVariation(110, 100);
      expect(variation).toBe(10);
    });

    it('deve calcular queda de 10%', () => {
      const variation = priceService.calculateVariation(90, 100);
      expect(variation).toBe(-10);
    });

    it('deve retornar 0 quando preços são iguais', () => {
      const variation = priceService.calculateVariation(100, 100);
      expect(variation).toBe(0);
    });

    it('deve retornar 0 quando preço anterior é 0', () => {
      const variation = priceService.calculateVariation(100, 0);
      expect(variation).toBe(0);
    });

    it('deve calcular variações decimais corretamente', () => {
      const variation = priceService.calculateVariation(105.5, 100);
      expect(variation).toBeCloseTo(5.5);
    });

    it('deve calcular queda de 50%', () => {
      const variation = priceService.calculateVariation(50, 100);
      expect(variation).toBe(-50);
    });

    it('deve calcular aumento de 100%', () => {
      const variation = priceService.calculateVariation(200, 100);
      expect(variation).toBe(100);
    });
  });

  describe('shouldNotify', () => {
    describe('notificação de queda', () => {
      it('deve notificar quando queda atinge threshold', () => {
        const result = priceService.shouldNotify(-10, 10, 0);
        expect(result).toBe(true);
      });

      it('deve notificar quando queda excede threshold', () => {
        const result = priceService.shouldNotify(-15, 10, 0);
        expect(result).toBe(true);
      });

      it('não deve notificar quando queda é menor que threshold', () => {
        const result = priceService.shouldNotify(-5, 10, 0);
        expect(result).toBe(false);
      });
    });

    describe('notificação de aumento', () => {
      it('deve notificar quando aumento atinge threshold', () => {
        const result = priceService.shouldNotify(15, 10, 15);
        expect(result).toBe(true);
      });

      it('deve notificar quando aumento excede threshold', () => {
        const result = priceService.shouldNotify(20, 10, 15);
        expect(result).toBe(true);
      });

      it('não deve notificar quando aumento é menor que threshold', () => {
        const result = priceService.shouldNotify(10, 10, 15);
        expect(result).toBe(false);
      });

      it('não deve notificar aumento quando increaseThreshold é 0', () => {
        const result = priceService.shouldNotify(50, 10, 0);
        expect(result).toBe(false);
      });
    });

    describe('sem variação', () => {
      it('não deve notificar quando não há variação', () => {
        const result = priceService.shouldNotify(0, 10, 15);
        expect(result).toBe(false);
      });
    });
  });
});
