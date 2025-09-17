# 🎰 Next Bet Casino - Plataforma Completa de Cassino Online

Uma plataforma profissional de cassino online desenvolvida com Next.js 14, TypeScript e tecnologias modernas.

## 🚀 Características Principais

### 🎮 Jogos
- **Slots Premium**: Gates of Olympus, Sweet Bonanza, Book of Dead
- **Jogos Crash**: Aviator, Spaceman, Crash personalizado
- **Cassino Ao Vivo**: Roleta, Blackjack, Baccarat (Evolution Gaming)
- **Jogos Originais**: Mines, Plinko, Dice
- **Provedores**: Pragmatic Play, Evolution Gaming, Play'n GO, NetEnt, Spribe

### 💰 Sistema de Pagamentos
- **PIX**: Integração completa (Conta: 12997286840)
- **Cartões**: Visa, Mastercard, Elo
- **Criptomoedas**: Bitcoin, Ethereum (Coinbase)
- **E-wallets**: Mercado Pago, PagSeguro
- **Processamento**: Tempo real com webhooks

### 🔐 Segurança & Compliance
- **KYC**: Verificação em 3 níveis
- **2FA**: Autenticação de dois fatores
- **Criptografia**: JWT + bcrypt
- **Auditoria**: Logs completos de transações
- **Rate Limiting**: Proteção contra ataques

### 🎁 Sistema de Bônus
- **Boas-vindas**: 100% até R$ 1.000 + 50 giros
- **Depósito**: Bônus escalonados
- **Cashback**: 10% automático
- **VIP**: 5 níveis com benefícios exclusivos
- **Torneios**: Competições semanais

### 📊 Analytics & Admin
- **Dashboard**: Métricas em tempo real
- **Relatórios**: Financeiros e operacionais
- **Alertas**: Sistema de notificações
- **Gestão**: Usuários, jogos, transações

## 🛠️ Tecnologias Utilizadas

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL/MySQL (configurável)
- **Autenticação**: JWT, bcrypt
- **Pagamentos**: Stripe, Mercado Pago, PIX
- **Deployment**: Vercel (recomendado)

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Banco de dados (PostgreSQL/MySQL)
- Contas nos provedores de pagamento

## 🚀 Instalação e Configuração

### 1. Clone o Repositório
\`\`\`bash
git clone <seu-repositorio>
cd casinoplatform
\`\`\`

### 2. Instale as Dependências
\`\`\`bash
npm install
# ou
yarn install
\`\`\`

### 3. Configure as Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

\`\`\`env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/casino_db"

# JWT
JWT_SECRET="seu_jwt_secret_super_seguro_aqui"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Mercado Pago
MERCADOPAGO_ACCESS_TOKEN="seu_access_token"
MERCADOPAGO_PUBLIC_KEY="sua_public_key"
MERCADOPAGO_WEBHOOK_URL="https://seudominio.com/api/webhooks/payments/mercadopago"
MERCADOPAGO_WEBHOOK_SECRET="seu_webhook_secret"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Coinbase
COINBASE_API_KEY="sua_api_key"
COINBASE_WEBHOOK_SECRET="seu_webhook_secret"

# PagSeguro
PAGSEGURO_EMAIL="seu_email@pagseguro.com"
PAGSEGURO_TOKEN="seu_token"
PAGSEGURO_APP_ID="seu_app_id"
PAGSEGURO_APP_KEY="sua_app_key"

# Binance Pay
BINANCE_API_KEY="sua_api_key"
BINANCE_SECRET_KEY="sua_secret_key"
BINANCE_MERCHANT_ID="seu_merchant_id"

# Provedores de Jogos
PRAGMATIC_OPERATOR_ID="seu_operator_id"
PRAGMATIC_SECRET_KEY="sua_secret_key"
PRAGMATIC_WEBHOOK_SECRET="seu_webhook_secret"

EVOLUTION_OPERATOR_ID="seu_operator_id"
EVOLUTION_API_KEY="sua_api_key"
EVOLUTION_WEBHOOK_SECRET="seu_webhook_secret"

PLAYNGO_OPERATOR_ID="seu_operator_id"
PLAYNGO_SECRET_KEY="sua_secret_key"
PLAYNGO_WEBHOOK_SECRET="seu_webhook_secret"

NETENT_OPERATOR_ID="seu_operator_id"
NETENT_API_KEY="sua_api_key"
NETENT_WEBHOOK_SECRET="seu_webhook_secret"

SPRIBE_OPERATOR_ID="seu_operator_id"
SPRIBE_API_KEY="sua_api_key"
SPRIBE_WEBHOOK_SECRET="seu_webhook_secret"
\`\`\`

### 4. Configure o Banco de Dados

Execute o script SQL para criar as tabelas:

\`\`\`bash
# Se usando PostgreSQL
psql -U seu_usuario -d casino_db -f scripts/create-complete-casino-database.sql

# Se usando MySQL
mysql -u seu_usuario -p casino_db < scripts/create-complete-casino-database.sql
\`\`\`

### 5. Execute o Projeto

\`\`\`bash
npm run dev
# ou
yarn dev
\`\`\`

Acesse: `http://localhost:3000`

## 🔧 Configurações Importantes

### PIX (Conta: 12997286840)
O sistema está configurado para receber pagamentos PIX na conta **12997286840**. Para alterar:
1. Edite `lib/enhanced-payment-system.ts`
2. Modifique a variável `PIX_ACCOUNT`

### Provedores de Jogos
Para ativar os provedores reais:
1. Cadastre-se nos provedores (Pragmatic Play, Evolution, etc.)
2. Obtenha as credenciais de API
3. Configure as variáveis de ambiente
4. Teste em ambiente sandbox primeiro

### Webhooks
Configure os webhooks nos provedores apontando para:
- Pagamentos: `https://seudominio.com/api/webhooks/payments/[provider]`
- Jogos: `https://seudominio.com/api/webhooks/game-results`

## 📱 Deploy em Produção

### Vercel (Recomendado)
1. Conecte seu repositório no Vercel
2. Configure as variáveis de ambiente
3. Deploy automático

### Outros Provedores
1. Build do projeto: `npm run build`
2. Configure variáveis de ambiente
3. Execute: `npm start`

## 🔒 Segurança em Produção

- [ ] Use HTTPS obrigatório
- [ ] Configure CORS adequadamente
- [ ] Implemente rate limiting
- [ ] Configure logs de auditoria
- [ ] Use secrets manager para credenciais
- [ ] Configure backup do banco de dados
- [ ] Monitore transações suspeitas

## 📊 Monitoramento

O sistema inclui:
- Dashboard de analytics em tempo real
- Alertas automáticos para anomalias
- Logs detalhados de todas as operações
- Métricas de performance e negócio

## 🆘 Suporte e Troubleshooting

### Problemas Comuns

**Erro de conexão com banco:**
- Verifique a `DATABASE_URL`
- Confirme se o banco está rodando
- Execute as migrations

**Pagamentos não funcionando:**
- Verifique as credenciais dos provedores
- Confirme os webhooks configurados
- Teste em ambiente sandbox

**Jogos não carregando:**
- Verifique credenciais dos provedores
- Confirme se está em whitelist
- Teste conectividade com APIs

### Logs Importantes
\`\`\`bash
# Logs de pagamento
tail -f logs/payments.log

# Logs de jogos
tail -f logs/games.log

# Logs de segurança
tail -f logs/security.log
\`\`\`

## 📄 Licença

Este projeto é proprietário. Todos os direitos reservados.

## 🤝 Contribuição

Para contribuir com o projeto:
1. Fork o repositório
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Abra um Pull Request

---

**Next Bet Casino** - Plataforma profissional de cassino online 🎰
