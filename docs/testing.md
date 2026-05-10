# Testes

## Estratégia

O projeto adota uma abordagem de testes em duas camadas com cobertura abrangente:

| Camada | Quantidade | Foco |
|--------|-----------|------|
| Unitários | 141 testes | Lógica de negócio isolada, sem banco |
| Integração | 93 testes | Operações de banco, endpoints HTTP, handlers |

## Rodando os Testes

```bash
# Unitários
yarn test:unit

# Integração
yarn test:integration

# Todos + relatório de cobertura
yarn test:coverage
```

## Testes Unitários (`src/tests/unit/`)

Testam serviços, validadores, handlers e tratamento de erros de forma isolada. Dependências externas (banco, Steam API, Telegram) são todas mockadas.

**O que é coberto:**
- `PriceService` — parsing de preço, cálculo de variação, lógica de threshold
- `UserService` — operações de usuário
- `NotificationService` — lógica de envio de alertas
- Validadores — skin name (formato, condição, tamanho) e threshold (range, tipo)
- Handlers do bot — fluxo step a step com inputs válidos e inválidos
- Classes de erro customizadas

## Testes de Integração (`src/tests/integration/`)

Testam o sistema com banco de dados real. Cada teste roda contra uma instância de PostgreSQL de teste e faz rollback automático ao final.

**O que é coberto:**
- `UserRepository` — insert, find, update de usuários
- `PriceHistoryRepository` — insert, find de histórico
- Endpoint `GET /health`
- Fluxo completo do bot com banco

## Configuração e Setup

```
src/tests/
├── setup/
│   ├── globalSetup.ts      # Inicia conexão com banco de teste (beforeAll)
│   └── globalTeardown.ts   # Fecha conexão (afterAll)
├── mocks/
│   └── database.ts         # Mock do cliente Drizzle para testes unitários
└── helpers/
    └── testDatabase.ts     # Instância do banco para testes de integração
```

**Configs Vitest:**
- `vitest.config.ts` — configuração base
- `vitest.config.unit.ts` — unitários (sem setup de banco)
- `vitest.config.integration.ts` — integração (com setup de banco, timeout 15s)

## Mocking

- **Banco de dados**: substituído por mock em testes unitários
- **Steam API**: interceptado via `nock` (intercepta chamadas axios)
- **Telegram**: Grammy é mockado nos testes de handler

## Cobertura

- Provider: V8
- Reporters: console (texto) + HTML (`coverage/`)
- Excluídos: arquivos de teste, interfaces, configs, `app.ts`

Para visualizar o relatório HTML:
```bash
yarn test:coverage
open coverage/index.html
```
