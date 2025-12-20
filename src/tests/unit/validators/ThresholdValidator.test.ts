import { describe, it, expect } from 'vitest';
import { validateThreshold } from '../../../shared/validators/ThresholdValidator';

describe('validateThreshold', () => {
  describe('valores válidos', () => {
    it('deve aceitar valor mínimo (1)', () => {
      const result = validateThreshold('1', 'decrease');
      expect(result.isValid).toBe(true);
      expect(result.value).toBe(1);
    });

    it('deve aceitar valor máximo (99)', () => {
      const result = validateThreshold('99', 'increase');
      expect(result.isValid).toBe(true);
      expect(result.value).toBe(99);
    });

    it('deve aceitar valores decimais', () => {
      const result = validateThreshold('10.5', 'decrease');
      expect(result.isValid).toBe(true);
      expect(result.value).toBe(10.5);
    });

    it('deve aceitar valores no meio do range', () => {
      const result = validateThreshold('50', 'increase');
      expect(result.isValid).toBe(true);
      expect(result.value).toBe(50);
    });
  });

  describe('valores inválidos', () => {
    it('deve rejeitar texto não numérico', () => {
      const result = validateThreshold('abc', 'decrease');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('número válido');
    });

    it('deve rejeitar string vazia', () => {
      const result = validateThreshold('', 'decrease');
      expect(result.isValid).toBe(false);
    });

    it('deve rejeitar valor abaixo do mínimo (0)', () => {
      const result = validateThreshold('0', 'decrease');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('entre 1% e 99%');
    });

    it('deve rejeitar valor acima do máximo (100)', () => {
      const result = validateThreshold('100', 'increase');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('entre 1% e 99%');
    });

    it('deve rejeitar valores negativos', () => {
      const result = validateThreshold('-5', 'decrease');
      expect(result.isValid).toBe(false);
    });
  });

  describe('mensagens de erro', () => {
    it('deve mostrar exemplo correto para decrease', () => {
      const result = validateThreshold('abc', 'decrease');
      expect(result.errorMessage).toContain('10 para -10%');
    });

    it('deve mostrar exemplo correto para increase', () => {
      const result = validateThreshold('abc', 'increase');
      expect(result.errorMessage).toContain('15 para +15%');
    });
  });
});
