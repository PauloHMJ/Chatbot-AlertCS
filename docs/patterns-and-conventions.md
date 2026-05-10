# Padrões e Convenções

## Estrutura de Pastas

```
src/
├── app.ts                          # Entry point — inicializa a aplicação
├── Application.ts                  # Composição: injeta dependências e sobe serviços
├── container/
│   └── Container.ts                # DI container — única fonte de instâncias
├── config/
│   └── index.ts                    # Lê e valida variáveis de ambiente
├── bot/
│   ├── TelegramBot.ts              # Inicializa o bot Grammy
│   ├── commands/                   # Um arquivo por comando (/start, /help, /skip)
│   ├── handlers/                   # Um arquivo por etapa do fluxo
│   └── registries/                 # Registra commands e handlers no bot
├── services/
│   ├── UserService.ts
│   ├── PriceService.ts
│   └── NotificationService.ts
├── repositories/
│   ├── UserRepository.ts
│   └── PriceHistoryRepository.ts
├── providers/
│   └── SteamCommunityProvider.ts
├── infrastructure/
│   ├── database/
│   │   ├── Client.ts               # Singleton da conexão Drizzle
│   │   ├── models/                 # Definição das tabelas (Drizzle schema)
│   │   ├── schema/                 # Re-exporta os schemas
│   │   └── migrations/             # Migrations geradas pelo Drizzle Kit
│   └── jobs/
│       └── CronjobSteam.ts
├── http/
│   └── Server.ts                   # Servidor Fastify
├── interfaces/                     # Contratos TypeScript (interfaces e tipos)
├── shared/
│   ├── constants/                  # Enums, mensagens do bot, config padrão
│   ├── errors/                     # Classes de erro customizadas
│   ├── validators/                 # Validação de input do usuário
│   └── types/                      # Tipos compartilhados
└── tests/
    ├── unit/                       # Testes unitários (sem banco)
    ├── integration/                # Testes de integração (com banco)
    ├── mocks/                      # Mocks de dependências
    └── setup/                      # Setup global (beforeAll / afterAll)
```

## Convenções de Código

### Nomenclatura
- **Classes**: PascalCase (`UserService`, `PriceHistoryRepository`)
- **Arquivos**: PascalCase para classes, camelCase para utilitários
- **Interfaces**: prefixo `I` (`IUserRepository`, `INotificationChannel`)
- **Enums**: PascalCase (`UserStep`, `SkinCondition`)
- **Variáveis e funções**: camelCase

### TypeScript
- Modo strict habilitado (`tsconfig.json`)
- Sem `any` implícito
- Sem variáveis não utilizadas
- Retornos de funções tipados explicitamente quando ambíguos

### Tratamento de Erros
- Classes customizadas que estendem `BaseError`
- `ProviderError` para falhas em integrações externas
- `withDatabaseErrorHandling()` envolve operações de banco para logging consistente
- Handlers do bot capturam exceções e enviam mensagem amigável ao usuário

### Validação de Input
Toda entrada do usuário passa por validadores em `src/shared/validators/`:

- **Skin name**: 5–100 chars, deve conter `|`, condição válida entre parênteses
  - Ex. válido: `AK-47 | Redline (Field-Tested)`
  - Condições aceitas: Factory New, Minimal Wear, Field-Tested, Well-Worn, Battle-Scarred
- **Threshold**: número inteiro entre 1 e 99

### Injeção de Dependências
Não existe framework de DI — o `Container.ts` instancia manualmente as classes na ordem correta e as passa como argumentos de construtor. Simples e sem magia.

```typescript
// Padrão de construtor
class UserService {
  constructor(private readonly userRepository: IUserRepository) {}
}
```

### Padrão Open/Closed em Notificações
Para adicionar um novo canal (ex: e-mail), basta implementar `INotificationChannel`:

```typescript
interface INotificationChannel {
  send(userId: string, message: string): Promise<void>
}

// Novo canal sem modificar NotificationService
class EmailChannel implements INotificationChannel {
  async send(userId: string, message: string) { ... }
}
```

### Logging
- Biblioteca: Pino com pino-pretty em desenvolvimento
- CronjobSteam loga cada verificação: preço atual, variação %, tentativas de retry
- Erros de banco são logados pelo wrapper `withDatabaseErrorHandling`

### Formatação de Preço
A Steam retorna preços no formato brasileiro (`R$ 1.253,71`). O `PriceService` faz o parsing:

```
"R$ 1.253,71" → remove símbolo → remove separador de milhar → troca vírgula → 1253.71
```

## Configuração do Ambiente

Todas as variáveis de ambiente são centralizadas em `src/config/index.ts` e validadas na inicialização. A aplicação falha com mensagem clara se alguma obrigatória estiver ausente.

| Variável | Obrigatória | Padrão | Descrição |
|----------|-------------|--------|-----------|
| `TOKEN_BOT` | Sim | — | Token do bot do Telegram |
| `DB_HOST` | Sim | — | Host do PostgreSQL |
| `DB_PORT` | Sim | — | Porta do PostgreSQL |
| `DB_NAME` | Sim | — | Nome do banco |
| `DB_USER` | Sim | — | Usuário do banco |
| `DB_PASSWORD` | Sim | — | Senha do banco |
| `PORT` | Não | `3000` | Porta do servidor HTTP |
| `HOST` | Não | `0.0.0.0` | Host do servidor |
| `NODE_ENV` | Não | `development` | Ambiente |
| `CORS_ORIGIN` | Não | `*` | Origem permitida no CORS |

Valores internos definidos em `src/shared/constants/`:

| Constante | Valor | Descrição |
|-----------|-------|-----------|
| `CRON_SCHEDULE` | `0 */2 * * *` | A cada 2 horas |
| `MIN_THRESHOLD` | `1` | Mínimo de % aceito |
| `MAX_THRESHOLD` | `99` | Máximo de % aceito |
| `DEFAULT_DECREASE_THRESHOLD` | `5` | Padrão sugerido |
| `RETRY_ATTEMPTS` | `3` | Tentativas na Steam API |
| `DELAY_BETWEEN_REQUESTS` | `3000` | ms entre retries |
