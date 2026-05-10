# Arquitetura

## Visão Geral

O AlertCS é um backend orientado a bot — a interface primária é o Telegram, e o servidor HTTP existe apenas para health check e monitoramento externo.

```
┌─────────────────────────────────────────────────┐
│                   Usuário                       │
└──────────────────────┬──────────────────────────┘
                       │ Telegram
┌──────────────────────▼──────────────────────────┐
│              Bot Layer (Grammy)                 │
│  Commands: /start  /help  /skip                 │
│  Handlers: SkinName → DecreaseThreshold →       │
│            IncreaseThreshold                    │
└──────────────────────┬──────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────┐
│             Service Layer                       │
│  UserService  │  PriceService  │ Notification   │
└──────┬────────┴───────┬────────┴────────┬────────┘
       │                │                 │
┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
│   Reposi-   │  │   Steam     │  │  Telegram   │
│    tórios   │  │  Provider   │  │   Channel   │
└──────┬──────┘  └─────────────┘  └─────────────┘
       │
┌──────▼──────┐
│ PostgreSQL  │
│  (Drizzle)  │
└─────────────┘

┌─────────────────────────────────────────────────┐
│           CronJob (a cada 2 horas)              │
│  Busca preço na Steam → Calcula variação →      │
│  Dispara notificação se threshold atingido      │
└─────────────────────────────────────────────────┘
```

## Camadas

### Bot Layer (`src/bot/`)
Responsável por toda interação com o Telegram. Usa o padrão de **state machine por steps** para guiar o usuário no cadastro do alerta:

| Step | Estado | O que espera |
|------|--------|--------------|
| `1`  | SKIN_NAME | Nome da skin |
| `2`  | DECREASE_THRESHOLD | % de queda |
| `3`  | INCREASE_THRESHOLD | % de aumento ou `/skip` |
| `done` | DONE | Monitoramento ativo |

### Service Layer (`src/services/`)
Contém as regras de negócio, sem acoplamento com Telegram ou banco de dados.

- **UserService** — operações CRUD de usuários
- **PriceService** — parsing de preço, cálculo de variação, lógica de threshold
- **NotificationService** — orquestra envio de alertas via canais configuráveis (padrão OCP)

### Repository Layer (`src/repositories/`)
Abstrai o acesso ao banco. Os serviços dependem das interfaces, não das implementações concretas.

- **UserRepository** — CRUD de usuários
- **PriceHistoryRepository** — histórico de preços por usuário

### Provider Layer (`src/providers/`)
Integrações com APIs externas.

- **SteamCommunityProvider** — consulta o preço atual da skin na Steam Market API com retry automático (3 tentativas, backoff de 3s)

### Infrastructure (`src/infrastructure/`)
- **Database** — singleton Drizzle/PostgreSQL
- **CronjobSteam** — job agendado (`0 */2 * * *`) que percorre todos os usuários com step `done` e verifica variação de preço

### HTTP Layer (`src/http/`)
Servidor Fastify mínimo com plugins de segurança (Helmet, CORS, Rate Limiting). Expõe apenas `GET /health`.

### Container (`src/container/`)
Instancia e injeta todas as dependências. Ponto central de composição da aplicação, facilitando testes e substituição de implementações.

## Padrões Aplicados

| Padrão | Onde | Benefício |
|--------|------|-----------|
| Dependency Injection | `Container.ts` | Testabilidade, baixo acoplamento |
| Repository | `repositories/` | Isola SQL do negócio |
| Service Layer | `services/` | Regras de negócio centralizadas |
| State Machine | `handlers/` + `step` no banco | Fluxo de onboarding previsível |
| Strategy / OCP | `NotificationService` + canais | Novos canais sem alterar código existente |
| Singleton | `Database.getInstance()` | Evita múltiplos connection pools |
| Retry com backoff | `SteamCommunityProvider` | Resiliência contra rate limit da Steam |

## Fluxo de Notificação

```
CronjobSteam (a cada 2h)
  └─► Para cada usuário com step = 'done'
        └─► SteamCommunityProvider.getPrice(skin)
              └─► PriceService.calculateVariation(atual, último)
                    └─► Se variação >= threshold
                          └─► NotificationService.notify()
                                └─► TelegramChannel.send()
```
