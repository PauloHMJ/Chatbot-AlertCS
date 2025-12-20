import { describe, it, expect } from 'vitest';
import { validateSkinName } from '../../../shared/validators/SkinNameValidator';

describe('validateSkinName', () => {
  describe('nomes válidos', () => {
    it('deve aceitar skin com formato correto e condição válida', () => {
      const result = validateSkinName('AK-47 | Redline (Field-Tested)');
      expect(result.isValid).toBe(true);
    });

    it('deve aceitar todas as condições válidas', () => {
      const conditions = [
        'Factory New',
        'Minimal Wear',
        'Field-Tested',
        'Well-Worn',
        'Battle-Scarred'
      ];

      conditions.forEach(condition => {
        const result = validateSkinName(`AWP | Dragon Lore (${condition})`);
        expect(result.isValid).toBe(true);
      });
    });

    it('deve aceitar skin sem condição especificada', () => {
      const result = validateSkinName('M4A4 | Howl');
      expect(result.isValid).toBe(true);
    });

    it('deve aceitar skin com espaços extras (trim)', () => {
      const result = validateSkinName('  AK-47 | Redline (Field-Tested)  ');
      expect(result.isValid).toBe(true);
    });
  });

  describe('tamanho inválido', () => {
    it('deve rejeitar nome muito curto (< 5 caracteres)', () => {
      const result = validateSkinName('A|B');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('entre 5 e 100 caracteres');
    });

    it('deve rejeitar nome muito longo (> 100 caracteres)', () => {
      const longName = 'A'.repeat(50) + ' | ' + 'B'.repeat(50);
      const result = validateSkinName(longName);
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('entre 5 e 100 caracteres');
    });
  });

  describe('formato inválido', () => {
    it('deve rejeitar skin sem separador "|"', () => {
      const result = validateSkinName('AK-47 Redline Field-Tested');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('Formato inválido');
      expect(result.errorMessage).toContain('Arma | Nome da Skin');
    });
  });

  describe('condição inválida', () => {
    it('deve rejeitar condição inexistente', () => {
      const result = validateSkinName('AK-47 | Redline (Nova)');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('Condição inválida');
      expect(result.errorMessage).toContain('"Nova"');
    });

    it('deve rejeitar condição com case errado', () => {
      const result = validateSkinName('AK-47 | Redline (field-tested)');
      expect(result.isValid).toBe(false);
      expect(result.errorMessage).toContain('Condição inválida');
    });

    it('deve listar condições válidas na mensagem de erro', () => {
      const result = validateSkinName('AK-47 | Redline (Invalida)');
      expect(result.errorMessage).toContain('Factory New');
      expect(result.errorMessage).toContain('Battle-Scarred');
    });
  });
});
