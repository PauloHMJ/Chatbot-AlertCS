import { MIN_THRESHOLD_PERCENTAGE, MAX_THRESHOLD_PERCENTAGE } from '../constants';

export interface ValidationResult {
  isValid: boolean;
  value?: number;
  errorMessage?: string;
}

export function validateThreshold(
  input: string,
  type: 'decrease' | 'increase'
): ValidationResult {
  const percentage = parseFloat(input);

  if (isNaN(percentage)) {
    return {
      isValid: false,
      errorMessage: `Por favor, envie um número válido entre ${MIN_THRESHOLD_PERCENTAGE} e ${MAX_THRESHOLD_PERCENTAGE} ` +
        `(ex: ${type === 'decrease' ? '10 para -10%' : '15 para +15%'})`
    };
  }

  if (percentage < MIN_THRESHOLD_PERCENTAGE || percentage > MAX_THRESHOLD_PERCENTAGE) {
    return {
      isValid: false,
      errorMessage: `A porcentagem deve estar entre ${MIN_THRESHOLD_PERCENTAGE}% e ${MAX_THRESHOLD_PERCENTAGE}%`
    };
  }

  return {
    isValid: true,
    value: percentage
  };
}
