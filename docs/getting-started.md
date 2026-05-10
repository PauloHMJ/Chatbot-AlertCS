# Getting Started

## Pré-requisitos

- Node.js 22+
- Yarn 1.22+
- PostgreSQL 16+ (ou Docker)
- Token do bot do Telegram — crie um bot no [@BotFather](https://t.me/BotFather)

## Instalação

```bash
git clone https://github.com/chatbot-csalert/cs-alert.git
cd cs-alert
yarn install
cp .env.example .env
```

Edite o `.env` com suas configurações (veja a seção abaixo).

## Variáveis de Ambiente

```env
# Telegram (obrigatório)
TOKEN_BOT=seu_token_aqui

# Banco de dados (obrigatório)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=alertcs
DB_USER=alertcs
DB_PASSWORD=alertcs123

# Servidor HTTP (opcional)
PORT=3000
HOST=0.0.0.0
NODE_ENV=development
CORS_ORIGIN=*
```

## Rodando com Docker (recomendado)

Sobe PostgreSQL, Redis e a aplicação de uma vez:

```bash
yarn docker:up      # Inicia os containers
yarn docker:logs    # Acompanha os logs em tempo real
yarn docker:down    # Para e remove os containers
```

## Rodando Localmente (sem Docker)

```bash
# 1. Crie o banco de dados
psql -U postgres -c "CREATE DATABASE alertcs;"

# 2. Aplique o schema
yarn db:push

# 3. Inicie em modo desenvolvimento (hot-reload)
yarn dev
```

## Verificando que está funcionando

Com o servidor rodando, acesse:
```
GET http://localhost:3000/health
```

Resposta esperada:
```json
{ "status": "ok", "timestamp": "..." }
```

Depois, encontre seu bot no Telegram e envie `/start` para iniciar o cadastro de um alerta.

## Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `yarn dev` | Desenvolvimento com hot-reload |
| `yarn build` | Compila TypeScript para `dist/` |
| `yarn start` | Roda a versão compilada |
| `yarn test:unit` | Testes unitários |
| `yarn test:integration` | Testes de integração |
| `yarn test:coverage` | Cobertura completa |
| `yarn lint` | Verifica estilo de código |
| `yarn lint:fix` | Corrige problemas automaticamente |
| `yarn db:push` | Aplica schema no banco |
| `yarn db:generate` | Gera migration a partir do schema |
| `yarn db:studio` | Interface visual do banco (Drizzle Studio) |
| `yarn docker:up` | Sobe containers Docker |
| `yarn docker:logs` | Logs dos containers |
| `yarn docker:down` | Para containers |
