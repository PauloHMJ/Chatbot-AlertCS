/**
 * PriceService - Responsável por operações com preços
 *
 * SOLID: Single Responsibility Principle (SRP)
 * Esta classe tem UMA única responsabilidade: operações matemáticas/lógicas com preços
 *
 * Antes: Toda essa lógica estava dentro do CronjobSteam
 * Problema: CronjobSteam tinha 6+ responsabilidades
 * Depois: Cada classe tem sua responsabilidade específica
 */

export interface IPriceService {
  parsePrice(priceString: string): number;
  calculateVariation(currentPrice: number, previousPrice: number): number;
  shouldNotify(variation: number, decreaseThreshold: number, increaseThreshold: number): boolean;
}

export class PriceService implements IPriceService {

  public parsePrice(priceString: string): number {
    const cleaned = priceString
      .replace(/[R$\s]/g, '')
      .replace('.', '')
      .replace(',', '.');

    return parseFloat(cleaned);
  }


  public calculateVariation(currentPrice: number, previousPrice: number): number {
    if (previousPrice === 0) return 0;

    return ((currentPrice - previousPrice) / previousPrice) * 100;
  }

  
  public shouldNotify(
    variation: number,
    decreaseThreshold: number,
    increaseThreshold: number
  ): boolean {
    const priceDecreased = variation < 0;
    const priceIncreased = variation > 0;

    if (priceDecreased && Math.abs(variation) >= decreaseThreshold) {
      return true;
    }

    if (priceIncreased && increaseThreshold > 0 && variation >= increaseThreshold) {
      return true;
    }

    return false;
  }
}
