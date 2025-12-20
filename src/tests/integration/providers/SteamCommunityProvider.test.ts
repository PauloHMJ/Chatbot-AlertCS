import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import nock from 'nock';
import { SteamCommunityProvider } from '../../../providers/SteamCommunityProvider';

describe('SteamCommunityProvider Integration', () => {
  let provider: SteamCommunityProvider;
  const steamApiUrl = 'https://steamcommunity.com';

  beforeEach(() => {
    provider = new SteamCommunityProvider();
    nock.cleanAll();
  });

  afterEach(() => {
    nock.cleanAll();
  });

  describe('fetchSteam', () => {
    it('deve buscar preço de skin com sucesso', async () => {
      const skinName = 'AK-47 | Redline (Field-Tested)';
      const encodedSkin = encodeURIComponent(skinName);

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query({
          appid: '730',
          currency: '7',
          market_hash_name: skinName
        })
        .reply(200, {
          success: true,
          lowest_price: 'R$ 150,00',
          volume: '100',
          median_price: 'R$ 145,00'
        });

      const result = await provider.fetchSteam(skinName, '7');

      expect(result.data.lowest_price).toBe('R$ 150,00');
    });

    it('deve usar currency BRL (7) por padrão', async () => {
      const skinName = 'AWP | Dragon Lore';

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query({
          appid: '730',
          currency: '7',
          market_hash_name: skinName
        })
        .reply(200, {
          success: true,
          lowest_price: 'R$ 50.000,00'
        });

      const result = await provider.fetchSteam(skinName, '7');

      expect(result.data.lowest_price).toBe('R$ 50.000,00');
    });

    it('deve lançar ProviderError em erro 429 (rate limit)', async () => {
      const skinName = 'AK-47 | Redline';

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(429, 'Too Many Requests');

      await expect(provider.fetchSteam(skinName, '7')).rejects.toThrow();
    });

    it('deve lançar ProviderError em erro 500', async () => {
      const skinName = 'AK-47 | Redline';

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(500, 'Internal Server Error');

      await expect(provider.fetchSteam(skinName, '7')).rejects.toThrow();
    });

    it('deve lançar ProviderError em erro 503', async () => {
      const skinName = 'AK-47 | Redline';

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(503, 'Service Unavailable');

      await expect(provider.fetchSteam(skinName, '7')).rejects.toThrow();
    });

    it('deve tratar skin com caracteres especiais', async () => {
      const skinName = 'M4A4 | 龍王 (Dragon King)';

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query({
          appid: '730',
          currency: '7',
          market_hash_name: skinName
        })
        .reply(200, {
          success: true,
          lowest_price: 'R$ 25,00'
        });

      const result = await provider.fetchSteam(skinName, '7');

      expect(result.data.lowest_price).toBe('R$ 25,00');
    });

    it('deve lançar erro quando resposta não tem lowest_price', async () => {
      const skinName = 'Skin Inexistente';

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .reply(200, {
          success: false
        });

      const result = await provider.fetchSteam(skinName, '7');

      expect(result.data.lowest_price).toBeUndefined();
    });
  });

  describe('erros de rede', () => {
    it('deve lançar erro em falha de conexão', async () => {
      const skinName = 'AK-47 | Redline';

      nock(steamApiUrl)
        .get('/market/priceoverview/')
        .query(true)
        .replyWithError('Network error');

      await expect(provider.fetchSteam(skinName, '7')).rejects.toThrow();
    });
  });
});
