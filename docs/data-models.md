# Modelos de Dados

## Tabelas

### `users`

Armazena os usuários e a configuração do alerta de cada um.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (UUIDv7) | PK gerado automaticamente |
| `idTelegram` | varchar(255) UNIQUE | ID do usuário no Telegram |
| `first_name` | varchar(255) | Primeiro nome no Telegram |
| `username` | varchar(255) | Username no Telegram |
| `step` | varchar(255) | Etapa atual do fluxo (`1`, `2`, `3`, `done`) |
| `skin` | varchar(255) | Nome da skin monitorada |
| `decreaseThreshold` | varchar(10) | % de queda para notificar |
| `increaseThreshold` | varchar(10) | % de aumento para notificar (opcional) |
| `createdAt` | timestamp | Data de criação |
| `updatedAt` | timestamp | Última atualização (auto-managed) |

### `price_history`

Registra o último preço verificado por usuário. Permite calcular a variação entre verificações.

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | UUID (UUIDv7) | PK gerado automaticamente |
| `idTelegram` | varchar(255) | ID do usuário (referência a `users`) |
| `price` | decimal(10,2) | Preço numérico atual |
| `priceFormatted` | varchar(255) | Preço formatado (`R$ X.XXX,XX`) |
| `skinName` | varchar(255) | Nome da skin (espelha `users.skin`) |
| `createdAt` | timestamp | Data de criação |
| `updatedAt` | timestamp | Última atualização |

## Estados do Fluxo (UserStep)

```
/start → step='1' → informa skin → step='2' → informa queda% → step='3' → informa aumento% ou /skip → step='done'
```

Usuários com `step='done'` são monitorados pelo cron job a cada 2 horas.

## Diagrama ER

```
users
  id (PK)
  idTelegram (UNIQUE)
  first_name
  username
  step
  skin
  decreaseThreshold
  increaseThreshold
  createdAt
  updatedAt
       │
       │ 1:N (idTelegram)
       ▼
price_history
  id (PK)
  idTelegram
  price
  priceFormatted
  skinName
  createdAt
  updatedAt
```

## Migrações

As migrações são gerenciadas pelo Drizzle Kit. Os arquivos ficam em `src/infrastructure/database/migrations/`.

```bash
# Aplicar schema atual no banco (desenvolvimento)
yarn db:push

# Gerar migration a partir das mudanças no schema
yarn db:generate

# Visualizar banco via interface gráfica
yarn db:studio
```
