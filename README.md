# 🎮 AlertCS

Sistema de monitoramento de preços de skins do Counter-Strike 2 (CS2) com notificações automáticas via Telegram.

<p align="center">
<img src="https://img.shields.io/badge/Node.js-22.x-339933?style=for-the-badge&logo=node.js"/>
<img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript"/>
<img src="https://img.shields.io/badge/Fastify-000000?style=for-the-badge&logo=fastify"/>
<img src="https://img.shields.io/badge/Telegram_Bot-26A5E4?style=for-the-badge&logo=telegram"/>
<img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql"/>
<img src="https://img.shields.io/badge/Drizzle_ORM-C5F74F?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker"/>
<img src="https://img.shields.io/badge/Status-Em_Desenvolvimento-orange?style=for-the-badge"/>
</p>

---

## 📖 Sobre o Projeto

O AlertCS é um sistema desenvolvido para monitorar preços de skins do Counter-Strike 2 no Mercado da Steam.

O usuário configura alertas personalizados através de um bot no Telegram e recebe notificações automáticas sempre que uma skin atingir a variação de preço desejada.

O projeto foi desenvolvido com foco em arquitetura backend, integração com APIs externas, banco de dados relacional e automação de processos.

---

## 🚀 Funcionalidades

✔ Cadastro de alertas via Telegram

✔ Monitoramento automático de skins CS2

✔ Definição de percentual de queda

✔ Definição de percentual de aumento

✔ Múltiplas skins por usuário

✔ Histórico de preços

✔ Notificações automáticas

✔ Imagem da skin nas notificações

✔ Botão direto para o Mercado Steam

✔ Consulta automática a cada 2 horas

✔ Banco de dados PostgreSQL

---

## 🛠 Tecnologias Utilizadas

* Node.js
* TypeScript
* Fastify
* Grammy
* PostgreSQL
* Drizzle ORM
* Docker
* Redis
* Vitest
* Git
* GitHub

---

## 📂 Estrutura do Projeto

```text
Backend-Chatbot-CSALERT
│
├── src/
│   ├── bot/
│   │   ├── commands/
│   │   ├── handlers/
│   │   └── registries/
│   │
│   ├── container/
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   └── jobs/
│   │
│   ├── interfaces/
│   │
│   ├── providers/
│   │
│   ├── repositories/
│   │
│   ├── services/
│   │
│   ├── shared/
│   │
│   ├── Application.ts
│   └── app.ts
│
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

---

## ⚙ Banco de Dados

### Users

Responsável pelo gerenciamento dos usuários do Telegram.

### Alerts

Responsável pelos alertas cadastrados pelos usuários.

Cada alerta possui:

* Nome da skin
* URL da imagem
* URL do Mercado Steam
* Percentual de queda
* Percentual de aumento

### Price History

Responsável pelo armazenamento do histórico de preços utilizado para cálculo das variações.

---

## ▶ Como Executar o Projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/PauloHMJ/AlertCS.git
```

### 2. Configurar o arquivo .env

```env
TOKEN_BOT=SEU_TOKEN

DB_HOST=postgres
DB_PORT=5432
DB_NAME=alertcs
DB_USER=postgres
DB_PASSWORD=postgres
```

### 3. Executar com Docker

```bash
docker compose up --build
```

---

## 🤖 Como Utilizar

### Iniciar Bot

```text
/start
```

### Fluxo

1. Informe o nome da skin
2. Defina a porcentagem de queda
3. Defina a porcentagem de aumento ou utilize:

```text
/skip
```

4. Aguarde as notificações automáticas

---

## 📩 Exemplo de Notificação

```text
🎮 Alerta de Preço

🎯 AK-47 | Redline (Field-Tested)

💰 Preço anterior: R$ 95,00
💰 Preço atual: R$ 82,00

📊 Variação: 📉 caiu 13,68%
```

Com:

✔ Imagem da skin

✔ Botão para abrir o Mercado Steam

---

## 🎯 Objetivos de Aprendizagem

* Desenvolvimento Backend com Node.js
* Arquitetura de Software
* Integração com APIs
* Banco de Dados PostgreSQL
* Docker
* Bots para Telegram
* Design Patterns
* SOLID
* Testes Automatizados

---

## 🚧 Roadmap

* [x] Cadastro de múltiplas skins
* [x] Histórico de preços
* [x] Notificações com imagem
* [x] Link direto para Steam
* [ ] Estatísticas avançadas
* [ ] Integração Discord

---

## 👨‍💻 Equipe

**Projeto AlertCS**

Desenvolvido como projeto acadêmico utilizando metodologias ágeis (Scrum + Jira).

**Paulo Henrique Manoel Junior**

GitHub:
https://github.com/PauloHMJ

**Rafael Meira**

GitHub:
https://github.com/RafaelMeir4

---

## 📄 Licença

Projeto desenvolvido para fins acadêmicos e educacionais.
