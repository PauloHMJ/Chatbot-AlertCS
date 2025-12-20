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
  /**
   * Converte string de preço brasileiro para número
   * Exemplo: "R$ 1.253,71" → 1253.71
   */
  public parsePrice(priceString: string): number {
    const cleaned = priceString
      .replace(/[R$\s]/g, '')  // Remove "R$" e espaços
      .replace('.', '')         // Remove ponto de milhar
      .replace(',', '.');       // Troca vírgula decimal por ponto

    return parseFloat(cleaned);
  }

  /**
   * Calcula a variação percentual entre dois preços
   * Exemplo: 100 → 110 = +10%
   * Exemplo: 100 → 90 = -10%
   */
  public calculateVariation(currentPrice: number, previousPrice: number): number {
    if (previousPrice === 0) return 0;

    return ((currentPrice - previousPrice) / previousPrice) * 100;
  }

  /**
   * Decide se deve notificar o usuário baseado nos thresholds
   *
   * Regras:
   * - Se preço CAIU e variação >= decreaseThreshold → notifica
   * - Se preço SUBIU e increaseThreshold > 0 e variação >= increaseThreshold → notifica
   */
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
