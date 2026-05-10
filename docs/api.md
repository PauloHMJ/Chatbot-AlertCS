# API

## Visão Geral

O AlertCS é primariamente um bot de Telegram. O servidor HTTP expõe apenas um endpoint, usado para monitoramento de saúde da aplicação.

---

## HTTP

### `GET /health`

Verifica se o servidor está no ar.

**Response `200 OK`:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Headers de segurança aplicados** (via Helmet):
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Strict-Transport-Security`

**Rate Limiting:** 100 requisições por minuto por IP.

---

## Bot do Telegram

### Comandos

#### `/start`
Inicia ou reinicia o fluxo de cadastro de um alerta. O usuário é criado no banco caso não exista, e o step é resetado para `1`.

**Fluxo após `/start`:**
```
/start
  └─► "Qual skin você quer monitorar?"
        └─► [usuário envia nome da skin]
              └─► "Qual % de queda para notificar?"
                    └─► [usuário envia número]
                          └─► "Qual % de aumento? (ou /skip)"
                                └─► [usuário envia número ou /skip]
                                      └─► "Alerta configurado!"
```

#### `/help`
Exibe instruções de uso e exemplos de formato de skin.

#### `/skip`
Disponível apenas no step `3`. Pula a configuração de threshold de aumento e finaliza o cadastro.

---

### Fluxo de Mensagens

Mensagens fora de comandos são roteadas pelo `MessageHandlerRegistry` com base no `step` atual do usuário:

| Step | Handler | Input esperado | Validação |
|------|---------|----------------|-----------|
| `1` | `SkinNameHandler` | Nome da skin | 5–100 chars, contém `\|`, condição válida |
| `2` | `DecreaseThresholdHandler` | Número inteiro | Entre 1 e 99 |
| `3` | `IncreaseThresholdHandler` | Número inteiro | Entre 1 e 99 |
| `done` | — | — | Mensagem informando que já há alerta ativo |

**Exemplos de input válido:**
```
AK-47 | Redline (Field-Tested)
AWP | Dragon Lore (Factory New)
M4A4 | Howl (Minimal Wear)
```

**Condições aceitas:**
- Factory New
- Minimal Wear
- Field-Tested
- Well-Worn
- Battle-Scarred

---

## Steam Community Market (Integração Externa)

O `SteamCommunityProvider` consulta a API pública da Steam para obter o preço atual de uma skin.

**Endpoint consultado:**
```
GET https://steamcommunity.com/market/priceoverview/
  ?appid=730
  &currency=7
  &market_hash_name={skinName}
```

**Parâmetros:**
- `appid=730` — CS2
- `currency=7` — BRL (Real brasileiro)
- `market_hash_name` — nome exato da skin (URL-encoded)

**Response esperado:**
```json
{
  "success": true,
  "lowest_price": "R$ 1.253,71",
  "volume": "12",
  "median_price": "R$ 1.200,00"
}
```

**Tratamento de erros:**
- HTTP 429 (rate limit): retry automático até 3 vezes com delay de 3s
- Falha após 3 tentativas: log do erro, usuário ignorado nessa rodada do cron
