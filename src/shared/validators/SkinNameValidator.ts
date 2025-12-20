import { ValidationResult } from './ThresholdValidator';

const MIN_LENGTH = 5;
const MAX_LENGTH = 100;

const VALID_CONDITIONS = [
  'Factory New',
  'Minimal Wear',
  'Field-Tested',
  'Well-Worn',
  'Battle-Scarred'
];

export function validateSkinName(input: string): ValidationResult {
  const trimmed = input.trim();

  if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
    return {
      isValid: false,
      errorMessage: `O nome deve ter entre ${MIN_LENGTH} e ${MAX_LENGTH} caracteres`
    };
  }

  if (!trimmed.includes('|')) {
    return {
      isValid: false,
      errorMessage: 'Formato inválido. Use: Arma | Nome da Skin (Condição)\nEx: AK-47 | Redline (Field-Tested)'
    };
  }

  const conditionMatch = trimmed.match(/\(([^)]+)\)$/);
  if (conditionMatch) {
    const condition = conditionMatch[1];
    if (!VALID_CONDITIONS.includes(condition)) {
      return {
        isValid: false,
        errorMessage: `Condição inválida: "${condition}"\nUse: Factory New, Minimal Wear, Field-Tested, Well-Worn ou Battle-Scarred`
      };
    }
  }

  return { isValid: true };
}
