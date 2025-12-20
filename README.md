# AlertCS Backend

Já perdeu uma promoção daquela skin que você tanto queria? O AlertCS resolve isso. Ele monitora os preços das skins de CS2 na Steam e te avisa no Telegram quando o preço cair (ou subir) de acordo com o que você configurar.

## O que esse projeto faz?

Basicamente, você configura um alerta pelo Telegram informando:
1. Qual skin quer monitorar
2. Qual a porcentagem de queda que te interessa
3. Qual a porcentagem de aumento (opcional)

A cada 2 horas, o sistema verifica o preço na Steam e, se houver variação significativa, você recebe uma notificação.

## Tecnologias

| O quê | Por quê |
|-------|---------|
| **Node.js + TypeScript** | Tipagem forte evita muitos bugs |
| **Fastify** | Servidor HTTP rápido e leve |
| **Grammy** | Lib para bots do Telegram |
| **PostgreSQL + Drizzle** | Banco relacional com ORM moderno |
| **Vitest** | Testes rápidos com ótima DX |

## Começando

### Pré-requisitos

- Node.js 22+
- Yarn
- PostgreSQL 16+
- Docker (opcional, mas recomendado)
- Token do bot do Telegram (pega no [@BotFather](https://t.me/BotFather))

### Instalação

```bash
# Clone o repo
git clone https://github.com/RafaelMeir4/Backend-Chatbot-CSALERT.git
cd Backend-Chatbot-CSALERT

# Instale as dependências
yarn install

# Configure o ambiente
cp .env.example .env
```

### Configuração do .env

```env
# Telegram
TOKEN_BOT=seu_token_aqui

# Banco de dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=alertcs
DB_USER=alertcs
DB_PASSWORD=alertcs123

# Servidor
PORT=3000
NODE_ENV=development
```

## Rodando o projeto

### Com Docker (recomendado)

O jeito mais fácil. Sobe tudo de uma vez: banco, servidor, tudo.

```bash
yarn docker:up      # Sobe os containers
yarn docker:logs    # Acompanha os logs
yarn docker:down    # Para tudo
```

### Sem Docker

Se preferir rodar localmente:

```bash
# 1. Crie o banco no PostgreSQL
psql -U postgres -c "CREATE DATABASE alertcs;"

# 2. Rode as migrations
yarn db:push

# 3. Inicie em desenvolvimento
yarn dev
```

## Usando o Bot

Depois que o servidor estiver rodando, é só conversar com o bot no Telegram:

1. `/start` - Inicia o cadastro de um novo alerta
2. Informe o nome da skin (ex: `AK-47 | Redline (Field-Tested)`)
3. Informe a porcentagem de queda para notificar (ex: `10`)
4. Informe a porcentagem de aumento ou `/skip` para ignorar

Pronto! O bot vai te avisar quando houver variação.

### Outros comandos

- `/help` - Mostra os comandos disponíveis

## Testes

O projeto tem cobertura de testes bem completa:

```bash
yarn test:unit        # 141 testes unitários (100% coverage)
yarn test:integration # 93 testes de integração
yarn test:coverage    # Relatório completo de cobertura
```

## Scripts disponíveis

| Comando | O que faz |
|---------|-----------|
| `yarn dev` | Roda em desenvolvimento com hot-reload |
| `yarn build` | Compila pra produção |
| `yarn start` | Roda a versão compilada |
| `yarn test:unit` | Testes unitários |
| `yarn test:integration` | Testes de integração |
| `yarn lint` | Verifica o código |
| `yarn lint:fix` | Corrige problemas automaticamente |
| `yarn db:push` | Aplica o schema no banco |
| `yarn db:studio` | Abre interface visual do banco |

## Estrutura do projeto

```
src/
├── app.ts                    # Ponto de entrada
├── Application.ts            # Composição da aplicação
├── container/                # Injeção de dependências
│
├── bot/                      # Tudo relacionado ao Telegram
│   ├── TelegramBot.ts
│   ├── commands/             # /start, /help, /skip
│   ├── handlers/             # Processa as mensagens
│   └── registries/           # Registra os handlers
│
├── services/                 # Regras de negócio
│   ├── UserService.ts
│   ├── PriceService.ts
│   └── NotificationService.ts
│
├── repositories/             # Acesso ao banco
│   ├── UserRepository.ts
│   └── PriceHistoryRepository.ts
│
├── providers/                # Integrações externas
│   └── SteamCommunityProvider.ts
│
├── infrastructure/           # Banco e jobs
│   ├── database/
│   │   ├── models/           # Schema do banco
│   │   └── Database.ts
│   └── jobs/
│       └── CronjobSteam.ts   # Verifica preços a cada 2h
│
├── http/                     # Servidor HTTP
│   └── Server.ts
│
├── shared/                   # Código compartilhado
│   ├── constants/
│   ├── errors/
│   └── validators/
│
└── tests/                    # Testes
    ├── unit/
    └── integration/
```

## API

O servidor expõe apenas um endpoint de health check:

```
GET /health
```

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Arquitetura

O projeto segue alguns princípios que facilitam a manutenção:

- **Injeção de dependência**: Facilita testes e troca de implementações
- **Repository pattern**: Isola o acesso ao banco
- **Service layer**: Centraliza regras de negócio
- **Handlers separados**: Cada etapa do fluxo tem seu handler

## Roadmap

- [ ] Plano gratuito: até 5 skins
- [ ] Plano premium (R$5-10/mês): skins ilimitadas

## Autor

Desenvolvido por **Meira Dev**

## Licença

Todos os direitos reservados.
