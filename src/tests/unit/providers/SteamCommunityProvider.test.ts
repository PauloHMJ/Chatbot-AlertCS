import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios, { AxiosError } from 'axios';
import { SteamCommunityProvider } from '../../../providers/SteamCommunityProvider';
import { ProviderError } from '../../../shared/errors/Error';

vi.mock('axios');

describe('SteamCommunityProvider', () => {
  let provider: SteamCommunityProvider;

  beforeEach(() => {
    vi.clearAllMocks();
    provider = new SteamCommunityProvider();
  });

  describe('fetchSteam', () => {
    it('deve retornar dados de preço com sucesso', async () => {
      const mockResponse = {
        data: {
          success: true,
          lowest_price: 'R$ 100,00',
          median_price: 'R$ 105,00'
        }
      };
      vi.mocked(axios.get).mockResolvedValue(mockResponse);

      const result = await provider.fetchSteam('AK-47 | Redline (Field-Tested)', '7');

      expect(result).toEqual(mockResponse);
      expect(axios.get).toHaveBeenCalledWith(
        'https://steamcommunity.com/market/priceoverview/?appid=730&currency=7&market_hash_name=AK-47 | Redline (Field-Tested)'
      );
    });

    it('deve lançar ProviderError com status correto quando axios retorna erro com status', async () => {
      const axiosError = new AxiosError('Request failed');
      axiosError.response = { status: 429 } as any;
      vi.mocked(axios.get).mockRejectedValue(axiosError);

      try {
        await provider.fetchSteam('AK-47 | Redline', '7');
        expect.fail('Deveria ter lançado erro');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);
        expect((error as ProviderError).statusCode).toBe(429);
      }
    });

    it('deve lançar ProviderError com status 503 quando axios retorna erro sem status', async () => {
      const axiosError = new AxiosError('Network error');
      vi.mocked(axios.get).mockRejectedValue(axiosError);

      try {
        await provider.fetchSteam('AK-47 | Redline', '7');
        expect.fail('Deveria ter lançado erro');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);
        expect((error as ProviderError).statusCode).toBe(503);
      }
    });

    it('deve lançar ProviderError com status 500 para erros não-axios', async () => {
      vi.mocked(axios.get).mockRejectedValue(new Error('Generic error'));

      try {
        await provider.fetchSteam('AK-47 | Redline', '7');
        expect.fail('Deveria ter lançado erro');
      } catch (error) {
        expect(error).toBeInstanceOf(ProviderError);
        expect((error as ProviderError).statusCode).toBe(500);
      }
    });

    it('deve incluir mensagem de erro correta', async () => {
      vi.mocked(axios.get).mockRejectedValue(new Error('error'));

      try {
        await provider.fetchSteam('AK-47 | Redline', '7');
        expect.fail('Deveria ter lançado erro');
      } catch (error) {
        expect((error as ProviderError).message).toBe('Não conseguimos estabelecer uma conexão no momento, tente novamente mais tarde!');
      }
    });

    it('deve usar URL correta com diferentes moedas', async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: {} });

      await provider.fetchSteam('AWP | Dragon Lore', '1');

      expect(axios.get).toHaveBeenCalledWith(
        'https://steamcommunity.com/market/priceoverview/?appid=730&currency=1&market_hash_name=AWP | Dragon Lore'
      );
    });
  });
});
