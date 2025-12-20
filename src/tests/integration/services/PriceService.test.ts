import { describe, it, expect, beforeEach } from 'vitest';
import { PriceService } from '../../../services/PriceService';

describe('PriceService Integration', () => {
  let priceService: PriceService;

  beforeEach(() => {
    priceService = new PriceService();
  });

  describe('parsePrice', () => {
    it('deve parsear preço em formato brasileiro', () => {
      expect(priceService.parsePrice('R$ 150,50')).toBe(150.50);
    });

    it('deve parsear preço com milhares', () => {
      expect(priceService.parsePrice('R$ 1.500,00')).toBe(1500);
    });

    it('deve parsear preço sem símbolo', () => {
      expect(priceService.parsePrice('150,50')).toBe(150.50);
    });

    it('deve parsear preço grande', () => {
      expect(priceService.parsePrice('R$ 50.000,00')).toBe(50000);
    });
  });

  describe('calculateVariation', () => {
    it('deve calcular variação negativa corretamente', () => {
      const variation = priceService.calculateVariation(90, 100);
      expect(variation).toBe(-10);
    });

    it('deve calcular variação positiva corretamente', () => {
      const variation = priceService.calculateVariation(110, 100);
      expect(variation).toBe(10);
    });

    it('deve retornar 0 quando preço não mudou', () => {
      const variation = priceService.calculateVariation(100, 100);
      expect(variation).toBe(0);
    });
  });

  describe('shouldNotify', () => {
    it('deve retornar true quando queda excede threshold', () => {
      const result = priceService.shouldNotify(-15, 10, 0);
      expect(result).toBe(true);
    });

    it('deve retornar true quando aumento excede threshold', () => {
      const result = priceService.shouldNotify(20, 10, 15);
      expect(result).toBe(true);
    });

    it('deve retornar false quando variação está dentro dos thresholds', () => {
      const result = priceService.shouldNotify(-5, 10, 15);
      expect(result).toBe(false);
    });

    it('deve retornar false quando variação positiva e threshold de aumento é 0', () => {
      const result = priceService.shouldNotify(20, 10, 0);
      expect(result).toBe(false);
    });
  });

  describe('cenários reais de monitoramento', () => {
    it('deve detectar queda significativa de preço', () => {
      const lastPrice = priceService.parsePrice('R$ 500,00');
      const currentPrice = priceService.parsePrice('R$ 400,00');
      const variation = priceService.calculateVariation(currentPrice, lastPrice);
      const shouldNotify = priceService.shouldNotify(variation, 10, 0);

      expect(variation).toBe(-20);
      expect(shouldNotify).toBe(true);
    });

    it('deve detectar aumento significativo de preço', () => {
      const lastPrice = priceService.parsePrice('R$ 100,00');
      const currentPrice = priceService.parsePrice('R$ 125,00');
      const variation = priceService.calculateVariation(currentPrice, lastPrice);
      const shouldNotify = priceService.shouldNotify(variation, 10, 20);

      expect(variation).toBe(25);
      expect(shouldNotify).toBe(true);
    });

    it('deve ignorar pequenas flutuações', () => {
      const lastPrice = priceService.parsePrice('R$ 100,00');
      const currentPrice = priceService.parsePrice('R$ 98,00');
      const variation = priceService.calculateVariation(currentPrice, lastPrice);
      const shouldNotify = priceService.shouldNotify(variation, 5, 10);

      expect(variation).toBe(-2);
      expect(shouldNotify).toBe(false);
    });
  });
});
