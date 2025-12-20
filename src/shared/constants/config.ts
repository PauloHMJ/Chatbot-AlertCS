/**
 * Configurações centralizadas da aplicação
 *
 * Clean Code: Evita "magic numbers" e "magic strings"
 * - Nomes descritivos explicam o propósito
 * - Mudanças em um único lugar
 * - Fácil de encontrar e modificar
 */

// ============================================
// CONFIGURAÇÕES DO CRON JOB
// ============================================

/** Executa a cada 2 horas */
export const CRON_SCHEDULE = '0 */2 * * *';

/** Delay entre requisições para evitar rate limit (ms) */
export const DELAY_BETWEEN_REQUESTS_MS = 3000;

/** Máximo de tentativas em caso de erro */
export const MAX_RETRY_ATTEMPTS = 3;

/** Threshold padrão se usuário não definir (%) */
export const DEFAULT_DECREASE_THRESHOLD = 5;

// ============================================
// VALIDAÇÃO DE THRESHOLD
// ============================================

/** Valor mínimo de porcentagem permitido */
export const MIN_THRESHOLD_PERCENTAGE = 1;

/** Valor máximo de porcentagem permitido */
export const MAX_THRESHOLD_PERCENTAGE = 99;

// ============================================
// ENUMS - Substituem strings soltas no código
// ============================================

/**
 * Steps do fluxo de configuração do usuário
 *
 * Antes (ruim):  step === '2'
 * Depois (bom):  step === UserStep.DECREASE_THRESHOLD
 */
export enum UserStep {
  /** Usuário está enviando nome da skin */
  SKIN_NAME = '1',

  /** Usuário está definindo % de queda */
  DECREASE_THRESHOLD = '2',

  /** Usuário está definindo % de aumento */
  INCREASE_THRESHOLD = '3',

  /** Configuração finalizada */
  DONE = 'done'
}

/**
 * Códigos de moeda da Steam API
 *
 * Antes (ruim):  fetchSteam(skin, '7')
 * Depois (bom):  fetchSteam(skin, Currency.BRL)
 */
export enum Currency {
  /** Real Brasileiro */
  BRL = '7',

  /** Dólar Americano */
  USD = '1',

  /** Euro */
  EUR = '3'
}
