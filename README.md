# AlertCS Backend

Sistema de alertas de preços de skins CS2 com integração com o Telegram.

## Sumário

- [Sobre](#sobre)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Executando com Docker](#executando-com-docker)
- [Executando sem Docker](#executando-sem-docker)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [API](#api)
- [Licença](#licença)

## Sobre

AlertCS é um backend para monitoramento de preços de skins de CS2 em diferentes marketplaces, com notificações via bot do Telegram.

### Funcionalidades

- Bot Telegram para consulta de preços de skins
- Monitoramento de preços em múltiplos marketplaces
- Sistema de alertas personalizados

## Tecnologias

- **Runtime:** Node.js
- **Linguagem:** TypeScript
- **Framework:** Fastify
- **Bot:** Grammy (Telegram)
- **Banco de Dados:** PostgreSQL
- **Cache:** Redis
- **Validação:** Zod
- **Testes:** Vitest

## Pré-requisitos

### Para todos os métodos

- [Node.js](https://nodejs.org/) 22 ou superior
- [Yarn](https://yarnpkg.com/) 1.22+
- Token de bot do Telegram (obter via [@BotFather](https://t.me/BotFather))

### Para execução com Docker

- [Docker](https://www.docker.com/) 20.10+
- [Docker Compose](https://docs.docker.com/compose/) 2.0+

### Para execução sem Docker

- [PostgreSQL](https://www.postgresql.org/) 16+
- [Redis](https://redis.io/) 7+

## Instalação

1. Clone o repositório:

```bash
git clone https://github.com/seu-usuario/alertcs.git
cd alertcs/backend
```

2. Instale as dependências:

```bash
yarn install
```

3. Configure as variáveis de ambiente:

```bash
cp .env.example .env
```

4. Edite o arquivo `.env` com suas configurações (veja a seção [Configuração](#configuração)).

## Configuração

Edite o arquivo `.env` com as seguintes variáveis:

### Aplicação

| Variável   | Descrição            | Exemplo                       |
| ---------- | -------------------- | ----------------------------- |
| `NODE_ENV` | Ambiente de execução | `development` ou `production` |
| `PORT`     | Porta do servidor    | `3000`                        |
| `          |

### Banco de Dados (PostgreSQL)

| Variável      | Descrição              | Exemplo                            |
| ------------- | ---------------------- | ---------------------------------- |
| `DB_HOST`     | Host do PostgreSQL     | `localhost` ou `postgres` (Docker) |
| `DB_PORT`     | Porta do PostgreSQL    | `5432`                             |
| `DB_NAME`     | Nome do banco de dados | `alertcs`                          |
| `DB_USER`     | Usuário do banco       | `alertcs`                          |
| `DB_PASSWORD` | Senha do banco         | `alertcs123`                       |

### Cache (Redis)

| Variável         | Descrição                 | Exemplo                         |
| ---------------- | ------------------------- | ------------------------------- |
| `REDIS_HOST`     | Host do Redis             | `localhost` ou `redis` (Docker) |
| `REDIS_PORT`     | Porta do Redis            | `6379`                          |
| `REDIS_PASSWORD` | Senha do Redis (opcional) | -                               |

### Telegram

| Variável    | Descrição                | Exemplo             |
| ----------- | ------------------------ | ------------------- |
| `TOKEN_BOT` | Token do bot do Telegram | `123456:ABC-DEF...` |

## Executando com Docker

A maneira mais simples de executar o projeto é usando Docker Compose, que configura automaticamente o PostgreSQL, Redis e a aplicação.

### Iniciar todos os serviços

```bash
yarn docker:up
```

Ou diretamente:

```bash
docker-compose up -d
```

### Verificar logs

```bash
yarn docker:logs
```

### Parar os serviços

```bash
yarn docker:down
```

### Serviços disponíveis

| Serviço    | Porta  | Descrição       |
| ---------- | ------ | --------------- |
| API        | `3000` | Backend Fastify |
| PostgreSQL | `5432` | Banco de dados  |
| Redis      | `6379` | Cache           |

## Executando sem Docker

### 1. Configurar PostgreSQL

Instale e inicie o PostgreSQL, depois crie o banco de dados:

```bash
# Conectar ao PostgreSQL
psql -U postgres

# Criar usuário e banco
CREATE USER alertcs WITH PASSWORD 'alertcs123';
CREATE DATABASE alertcs OWNER alertcs;
GRANT ALL PRIVILEGES ON DATABASE alertcs TO alertcs;
\q
```

### 2. Configurar Redis

Instale e inicie o Redis:

```bash
# Ubuntu/Debian
sudo apt install redis-server
sudo systemctl start redis

# macOS (Homebrew)
brew install redis
brew services start redis

# Verificar se está rodando
redis-cli ping
# Deve retornar: PONG
```

### 3. Configurar variáveis de ambiente

Edite o `.env` com os hosts locais:

```env
DB_HOST=localhost
REDIS_HOST=localhost
```

### 4. Executar em desenvolvimento

```bash
yarn dev
```

### 5. Executar em produção

```bash
# Compilar TypeScript
yarn build

# Iniciar servidor
yarn start
```

## Scripts Disponíveis

| Script               | Descrição                                     |
| -------------------- | --------------------------------------------- |
| `yarn dev`           | Inicia em modo desenvolvimento com hot-reload |
| `yarn build`         | Compila TypeScript para JavaScript            |
| `yarn start`         | Inicia o servidor compilado (produção)        |
| `yarn test`          | Executa os testes                             |
| `yarn test:ui`       | Executa testes com interface visual           |
| `yarn test:coverage` | Gera relatório de cobertura de testes         |
| `yarn lint`          | Verifica código com ESLint                    |
| `yarn lint:fix`      | Corrige problemas do ESLint automaticamente   |
| `yarn format`        | Formata código com Prettier                   |
| `yarn type-check`    | Verifica tipos TypeScript                     |
| `yarn docker:up`     | Inicia containers Docker                      |
| `yarn docker:down`   | Para containers Docker                        |
| `yarn docker:logs`   | Exibe logs dos containers                     |

## Estrutura do Projeto

```
backend/
├── src/
│   ├── server.ts              # Ponto de entrada
│   ├── bot/                   # Bot Telegram
│   │   ├── TelegramBot.ts     # Gerenciador do bot
│   │   ├── commands/          # Comandos (/start, /help, /price)
│   │   └── handlers/          # Handlers de mensagens
│   ├── core/
│   │   └── database/
│   │       └── migrations/    # Migrações SQL
│   └── shared/
│       ├── constants/         # Constantes e mensagens
│       ├── types/             # Tipos TypeScript
│       ├── errors/            # Definições de erros
│       └── utils/             # Utilitários
├── tests/                     # Testes
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docs/                      # Documentação
├── Dockerfile                 # Build Docker
├── docker-compose.yml         # Orquestração de serviços
├── package.json
├── tsconfig.json
└── .env.example
```

## API

### Health Check

```
GET /health
```

Resposta:

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Licença

Este projeto está sob a licença MIT.
