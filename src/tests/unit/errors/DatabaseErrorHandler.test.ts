import { describe, it, expect, vi } from 'vitest';
import { withDatabaseErrorHandling } from '../../../shared/errors/DatabaseErrorHandler';
import { ProviderError } from '../../../shared/errors/Error';

describe('withDatabaseErrorHandling', () => {
  describe('operação bem sucedida', () => {
    it('deve retornar resultado da operação', async () => {
      const mockData = [{ id: 1, name: 'test' }];
      const operation = async () => mockData;

      const result = await withDatabaseErrorHandling(operation, 'Erro ao buscar');

      expect(result).toEqual(mockData);
    });

    it('deve funcionar com diferentes tipos de retorno', async () => {
      const stringOperation = async () => 'success';
      const numberOperation = async () => 42;

      expect(await withDatabaseErrorHandling(stringOperation, 'erro')).toBe('success');
      expect(await withDatabaseErrorHandling(numberOperation, 'erro')).toBe(42);
    });
  });

  describe('operação com erro', () => {
    it('deve lançar ProviderError quando operação falha', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const failingOperation = async () => {
        throw new Error('Database connection failed');
      };

      await expect(
        withDatabaseErrorHandling(failingOperation, 'Erro customizado')
      ).rejects.toThrow(ProviderError);
      consoleSpy.mockRestore();
    });

    it('deve incluir mensagem de erro customizada', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const failingOperation = async () => {
        throw new Error('Original error');
      };

      try {
        await withDatabaseErrorHandling(failingOperation, 'Mensagem customizada');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);
        expect((error as ProviderError).message).toBe('Mensagem customizada');
      }
      consoleSpy.mockRestore();
    });

    it('deve logar erro original no console', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const originalError = new Error('Original error');
      const failingOperation = async () => {
        throw originalError;
      };

      try {
        await withDatabaseErrorHandling(failingOperation, 'Erro');
      } catch {
      }

      expect(consoleSpy).toHaveBeenCalledWith('[Database Error]', originalError);
      consoleSpy.mockRestore();
    });

    it('deve retornar status 500', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const failingOperation = async () => {
        throw new Error('Error');
      };

      try {
        await withDatabaseErrorHandling(failingOperation, 'Erro');
      } catch (error) {
        expect((error as ProviderError).statusCode).toBe(500);
      }
      consoleSpy.mockRestore();
    });
  });
});
