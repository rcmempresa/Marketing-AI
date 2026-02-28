# Marketing AI SaaS Platform

**Plataforma de Marketing Autónomo com IA para PMEs e Agências**

> MVP v1.0 — URL do produto → campanha completa em 2 minutos, gerida por agentes IA.

---

## Índice

- [Visão Geral](#visão-geral)
- [Arquitetura](#arquitetura)
- [Funcionalidades MVP](#funcionalidades-mvp)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Execução Local](#execução-local)
- [API Reference](#api-reference)
- [Modelo de Negócio](#modelo-de-negócio)
- [Roadmap de Integração IA](#roadmap-de-integração-ia)
- [Roadmap White-Label](#roadmap-white-label)
- [Deployment em Produção](#deployment-em-produção)

---

## Visão Geral

A **Marketing AI SaaS** é uma plataforma de micro-SaaS que automatiza completamente a criação e gestão de campanhas de marketing digital para pequenos e-commerces. O utilizador insere o URL de um produto, define o budget e os agentes IA tratam de tudo:

1. **Creative Agent** — Analisa o produto, gera copy persuasivo (GPT-4), imagens (DALL-E 3) e audiências otimizadas
2. **Media Buying Agent** — Publica a campanha no Meta Ads, Google Ads ou TikTok Ads via API
3. **Analytics Agent** — Monitoriza métricas em tempo real, gera recomendações e otimiza budgets

### Modelo de Negócio

| Plano | Preço | Campanhas | Target |
|-------|-------|-----------|--------|
| Free | €0/mês | 1 | Teste |
| Pro | €49/mês | 10 | SMBs |
| Growth | €149/mês | Ilimitadas | Escala |
| White-Label 10 | €299/mês | Ilimitadas | Agências |
| White-Label 25 | €499/mês | Ilimitadas | Agências Enterprise |

**Taxa de Performance**: 2% do Ad Spend gerido (sobre plano Pro+)
**Marketplace**: Comissão 20-30% sobre Creative Packs e Skills de Agentes (roadmap)

---

## Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND                            │
│              Next.js 15 + React 19                     │
│        Dashboard │ Campanhas │ Reports │ Billing        │
└─────────────────────┬───────────────────────────────────┘
                      │ REST API / GraphQL (futuro)
┌─────────────────────▼───────────────────────────────────┐
│                  API GATEWAY                            │
│               Nginx + FastAPI                           │
│     Rate Limiting │ Auth │ Tenant Routing               │
└──────────┬──────────────────────┬───────────────────────┘
           │                      │
┌──────────▼──────────┐  ┌───────▼────────────────────────┐
│   FastAPI Backend   │  │        Agent Orchestrator       │
│  /api/v1/auth       │  │                                 │
│  /api/v1/campaigns  │  │  ┌─────────────────────────┐   │
│  /api/v1/subscr.    │  │  │   Creative Agent (GPT-4) │   │
│                     │  │  │   • Product Analysis     │   │
│  SQLAlchemy ORM     │  │  │   • Copy Generation      │   │
│  Pydantic v2        │  │  │   • Image Gen (DALL-E 3) │   │
└──────────┬──────────┘  │  │   • Audience Suggestions │   │
           │             │  └─────────────────────────┘   │
┌──────────▼──────────┐  │  ┌─────────────────────────┐   │
│    PostgreSQL 16    │  │  │  Media Buying Agent      │   │
│                     │  │  │   • Meta Ads API         │   │
│  users              │  │  │   • Google Ads API       │   │
│  campaigns          │  │  │   • TikTok Ads API       │   │
│  campaign_metrics   │  │  └─────────────────────────┘   │
│  subscriptions      │  │  ┌─────────────────────────┐   │
│  payments           │  │  │  Analytics Agent         │   │
│  agent_runs         │  │  │   • Metric Aggregation   │   │
│  api_keys           │  │  │   • Anomaly Detection    │   │
└─────────────────────┘  │  │   • Auto-Optimization    │   │
                         │  └─────────────────────────┘   │
┌─────────────────────┐  └────────────────────────────────┘
│       Redis         │
│  Session Cache      │
│  Task Queue         │
│  Rate Limit Store   │
└─────────────────────┘
```

### Stack Tecnológica

**Backend**
- Python 3.12 + FastAPI 0.115 (async)
- SQLAlchemy 2.0 (async ORM) + Alembic (migrations)
- PostgreSQL 16 (primary store)
- Redis 7 (cache + queue)
- Stripe SDK (pagamentos)

**Frontend**
- Next.js 15 + React 19 (App Router)
- TailwindCSS 3 (styling)
- TanStack Query v5 (server state)
- Recharts (analytics charts)
- React Hook Form + Zod (forms)

**IA / Agentes**
- OpenAI GPT-4o (copy generation)
- OpenAI DALL-E 3 (image generation)
- Gemini 3.0 (roadmap)
- Midjourney API (roadmap)

**Infraestrutura**
- Docker + Docker Compose (desenvolvimento)
- Kubernetes (produção — manifests em `infrastructure/kubernetes/`)
- Nginx (reverse proxy)

---

## Funcionalidades MVP

### Fase 0 (atual — mock)
- [x] Registo e autenticação JWT
- [x] Dashboard com métricas agregadas
- [x] Criação de campanha via URL de produto
- [x] Creative Agent (copy + imagens — mock/GPT-4)
- [x] Media Buying Agent (Meta Ads — mock/real)
- [x] Analytics Agent (métricas + recomendações)
- [x] Gestão de planos (Free/Pro/Growth)
- [x] Integração Stripe (checkout + webhooks)
- [x] Relatórios com gráficos
- [x] Multi-plataforma UI (Meta/Google/TikTok)

### Fase 1 (0-6 meses)
- [ ] Meta Ads API real (publicação + métricas)
- [ ] Scraping real de product pages
- [ ] DALL-E 3 imagens de criativos
- [ ] A/B Testing automático
- [ ] Email alerts (performance drops)
- [ ] Demo user seed automático
- [ ] Onboarding flow guiado

---

## Estrutura do Projeto

```
Marketing-AI/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI app entry point
│   │   ├── core/
│   │   │   ├── config.py              # Settings (pydantic-settings)
│   │   │   └── security.py            # JWT auth, password hashing
│   │   ├── db/
│   │   │   ├── base.py                # DeclarativeBase + TimestampMixin
│   │   │   ├── session.py             # Async engine + session factory
│   │   │   └── migrations/            # Alembic migrations
│   │   ├── models/
│   │   │   ├── user.py                # User, PlanType, UserRole
│   │   │   ├── campaign.py            # Campaign, Status, Platform
│   │   │   ├── metrics.py             # CampaignMetric (daily)
│   │   │   ├── subscription.py        # Subscription, Payment
│   │   │   └── agent.py               # AgentRun, APIKey
│   │   ├── schemas/
│   │   │   ├── user.py                # Pydantic schemas
│   │   │   ├── campaign.py            # Request/Response models
│   │   │   └── subscription.py        # Plans, Subscription schemas
│   │   ├── api/v1/
│   │   │   ├── router.py              # API router aggregator
│   │   │   └── endpoints/
│   │   │       ├── auth.py            # /auth/register, /login, /me
│   │   │       ├── campaigns.py       # CRUD + analytics + regenerate
│   │   │       └── subscriptions.py   # Plans + Stripe + Webhooks
│   │   ├── services/
│   │   │   ├── user_service.py        # User CRUD + auth logic
│   │   │   └── campaign_service.py    # Campaign CRUD + limit checks
│   │   └── agents/
│   │       ├── orchestrator.py        # Pipeline coordinator
│   │       ├── creative/
│   │       │   └── creative_agent.py  # GPT-4 copy + DALL-E images
│   │       ├── media_buying/
│   │       │   └── meta_agent.py      # Meta Ads API
│   │       └── analytics/
│   │           └── analytics_agent.py # Metrics + recommendations
│   ├── requirements.txt
│   ├── Dockerfile
│   └── alembic.ini
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx               # Landing page
│   │   │   ├── layout.tsx             # Root layout
│   │   │   ├── providers.tsx          # React Query provider
│   │   │   ├── globals.css            # Tailwind + custom classes
│   │   │   ├── auth/
│   │   │   │   ├── login/page.tsx     # Login form
│   │   │   │   └── register/page.tsx  # Register form
│   │   │   ├── dashboard/
│   │   │   │   ├── layout.tsx         # Dashboard layout with sidebar
│   │   │   │   └── page.tsx           # Main dashboard
│   │   │   ├── campaigns/
│   │   │   │   ├── page.tsx           # Campaign list + filters
│   │   │   │   ├── new/page.tsx       # Create campaign wizard
│   │   │   │   └── [id]/page.tsx      # Campaign detail + analytics
│   │   │   ├── reports/
│   │   │   │   └── page.tsx           # Analytics reports
│   │   │   └── settings/billing/
│   │   │       └── page.tsx           # Subscription management
│   │   ├── components/
│   │   │   └── layout/
│   │   │       └── Sidebar.tsx        # Navigation sidebar
│   │   └── lib/
│   │       ├── api.ts                 # Axios client + API methods
│   │       └── auth.ts                # Token management + helpers
│   ├── package.json
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   └── Dockerfile
│
├── infrastructure/
│   ├── nginx/nginx.conf               # Reverse proxy config
│   └── kubernetes/                    # K8s manifests (production)
│
├── scripts/
│   └── init.sql                       # PostgreSQL seed
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Execução Local

### Pré-requisitos

- Docker Desktop 4.x+
- Node.js 20+ (apenas para desenvolvimento frontend)
- Python 3.12+ (apenas para desenvolvimento backend)

### Opção A: Docker Compose (recomendado)

```bash
# 1. Clonar o repositório
git clone <repo-url>
cd Marketing-AI

# 2. Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com as suas chaves API (apenas OPENAI_API_KEY é necessário para MVP)

# 3. Iniciar todos os serviços
docker compose up -d

# 4. Verificar logs
docker compose logs -f backend

# 5. Aceder
# Frontend:  http://localhost:3000
# Backend:   http://localhost:8000
# API Docs:  http://localhost:8000/docs
```

### Opção B: Desenvolvimento Local

**Backend:**
```bash
cd backend

# Criar ambiente virtual
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Instalar dependências
pip install -r requirements.txt

# Configurar .env
cp ../.env.example .env
# Edite .env e defina DATABASE_URL para uma base de dados local

# Iniciar PostgreSQL + Redis via Docker (apenas as infra)
docker compose up -d db redis

# Criar tabelas (modo debug faz auto-create)
# Ou usar Alembic: alembic upgrade head

# Iniciar servidor
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend:**
```bash
cd frontend

# Instalar dependências
npm install --legacy-peer-deps

# Configurar
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Iniciar servidor de desenvolvimento
npm run dev
```

**Aceder:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### Criar utilizador demo

```bash
# Via API (curl)
curl -X POST http://localhost:8000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@marketingai.com",
    "password": "demo12345",
    "full_name": "Demo User",
    "company_name": "Demo Loja"
  }'
```

---

## API Reference

### Autenticação

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "João Silva",
  "company_name": "Minha Loja"
}

→ { "access_token": "eyJ...", "token_type": "bearer", "user": {...} }
```

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "email": "user@example.com", "password": "password123" }
```

```http
GET /api/v1/auth/me
Authorization: Bearer <token>
```

### Campanhas

```http
# Criar campanha (dispara AI pipeline automaticamente)
POST /api/v1/campaigns
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_url": "https://minhaloja.com/produto/tenis-running-x",
  "platform": "meta",
  "objective": "conversions",
  "daily_budget": 20.00,
  "niche": "Desporto & Fitness",
  "target_location": "Portugal",
  "target_age_min": 25,
  "target_age_max": 45
}

→ { "id": 1, "status": "draft", "agent_run_id": "run_1_...", ... }
# Status muda para "generating" → "active" automaticamente
```

```http
# Listar campanhas
GET /api/v1/campaigns?page=1&page_size=20&status=active
Authorization: Bearer <token>
```

```http
# Detalhes da campanha
GET /api/v1/campaigns/{id}
Authorization: Bearer <token>
```

```http
# Analytics da campanha
GET /api/v1/campaigns/{id}/analytics?days=30
Authorization: Bearer <token>

→ {
    "stats": { "total_spend": 450, "total_revenue": 1800, "avg_roas": 4.0, ... },
    "recommendations": [
      { "type": "success", "title": "ROAS excelente!", "action": "Aumente o budget em 30%" }
    ]
  }
```

```http
# Dashboard stats
GET /api/v1/campaigns/dashboard
Authorization: Bearer <token>
```

```http
# Regenerar criativos com IA
POST /api/v1/campaigns/{id}/regenerate
Authorization: Bearer <token>
```

### Subscrições

```http
# Listar planos
GET /api/v1/subscriptions/plans
```

```http
# Subscrever plano
POST /api/v1/subscriptions/subscribe
Authorization: Bearer <token>
Content-Type: application/json

{ "plan": "pro" }

→ { "checkout_url": "https://checkout.stripe.com/..." }
# Ou em mock/dev: { "message": "Subscribed to Pro (mock)" }
```

```http
# Cancelar subscrição
POST /api/v1/subscriptions/cancel
Authorization: Bearer <token>
```

```http
# Histórico de pagamentos
GET /api/v1/subscriptions/payments
Authorization: Bearer <token>
```

---

## Modelo de Negócio

### Receitas

```
MRR Target (12 meses):
─────────────────────────────────
100 clientes Free          = €0
 50 clientes Pro (€49)     = €2.450
 20 clientes Growth (€149) = €2.980
  5 agências WL (€299+)    = €1.495
─────────────────────────────────
MRR Base                   = €6.925

Performance Fee (2%):
  50 clientes Pro × €500/mês ad spend × 2% = €500
  20 clientes Growth × €2000/mês × 2%      = €800
─────────────────────────────────
MRR Total (Mês 12)         ≈ €8.225

Target MRR Mês 36:         €100.000+
```

### Estrutura de Custos (estimativa)

| Item | Custo/mês |
|------|-----------|
| Infraestrutura (Kubernetes/GCP) | €200-500 |
| OpenAI API (GPT-4 + DALL-E) | €0.01-0.05/campanha |
| Stripe fees (2.9% + €0.30) | variável |
| Meta/Google API | gratuito |

---

## Roadmap de Integração IA

### Fase 1: MVP Funcional (Mês 1-3)
```
✅ Mock agents (estrutura definida)
→ OpenAI GPT-4o copy generation real
→ DALL-E 3 image generation real
→ Product page scraping (BeautifulSoup/Playwright)
→ Meta Ads API real (publicação + métricas)
```

### Fase 2: Multi-Plataforma (Mês 3-6)
```
→ Google Ads API (Search + Display campaigns)
→ TikTok Ads API (Vídeo campaigns)
→ A/B Testing automático entre variantes
→ Budget optimization (realocação automática por ROAS)
→ Anomaly detection (spike alerts via email/webhook)
```

### Fase 3: Agentes Avançados (Mês 6-12)
```
→ Gemini 3.0 / Claude integration (multi-model routing)
→ Midjourney API (imagens premium)
→ Vídeo generation (Runway ML / Sora API)
→ Competitor analysis agent
→ Dynamic creative optimization (DCO)
→ Predictive budgeting (ML model)
→ Celery task queue para agent pipeline assíncrono
```

### Fase 4: Marketplace (Mês 12-18)
```
→ Creative Packs marketplace (templates, copies, imagens)
→ Agent Skills marketplace (custom automation flows)
→ API aberta para developers externos
→ SDK JavaScript/Python para integrações
→ Shopify app integration
→ CRM integrations (HubSpot, ActiveCampaign)
```

### Integração de IA: Diagrama de Fluxo

```
URL do Produto
     │
     ▼
┌─────────────────────────────────────────────┐
│          Creative Agent Pipeline            │
│                                             │
│  1. Playwright scrape → product data        │
│  2. GPT-4o → analyze + extract features    │
│  3. GPT-4o → generate copy variants (A/B)  │
│  4. DALL-E 3 → 3 ad creatives              │
│  5. GPT-4o → audience targeting data       │
│  6. Score variants → pick best              │
└──────────────────────┬──────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────┐
│         Media Buying Agent Pipeline         │
│                                             │
│  1. Select platform API (Meta/Google/TT)    │
│  2. Create campaign + ad sets               │
│  3. Upload creatives (images + copy)        │
│  4. Set targeting + budget                  │
│  5. Launch campaign (paused for review)     │
│  6. Activate after human/auto approval      │
└──────────────────────┬──────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────┐
│        Analytics Agent (continuous)         │
│                                             │
│  Every 6h: pull metrics from platform APIs  │
│  Calculate: ROAS, CTR, CPA, anomalies       │
│  If ROAS < 2.0: alert + pause low ad sets   │
│  If ROAS > 4.0: recommend budget increase   │
│  Weekly: send performance report email      │
└─────────────────────────────────────────────┘
```

---

## Roadmap White-Label

### Fase 1: Branding Básico (Mês 6-9)
```python
# Multi-tenant já suportado via tenant_id em User model
# Cada agência tem:
- tenant_id único (slug da agência)
- tenant_domain (ex: app.agencia.pt)
- Logo e cores customizadas (JSON config)
- Subdomain routing via Nginx
```

### Fase 2: Dashboard White-Label (Mês 9-12)
```
→ Dashboard customizável por agência
→ Remoção de branding "Marketing AI"
→ Gestão de clientes da agência (sub-accounts)
→ Relatórios com logo da agência
→ Email templates com branding da agência
```

### Fase 3: API + SDK (Mês 12-18)
```
→ API Keys por agência (já modelado em api_keys table)
→ API documentation white-labeled
→ Webhooks para sistemas da agência
→ Rate limiting por plano de agência
→ Usage analytics por agência
```

### Configuração Nginx para Multi-Tenant
```nginx
# infrastructure/nginx/nginx.conf
server {
    listen 80;
    server_name *.marketing-ai.com;

    location / {
        # Extrair tenant do subdomain
        set $tenant $1;
        proxy_pass http://frontend;
        proxy_set_header X-Tenant $tenant;
    }
}
```

---

## Deployment em Produção

### Google Cloud Platform (recomendado)

```bash
# 1. GKE Cluster
gcloud container clusters create marketing-ai \
  --num-nodes=3 \
  --machine-type=e2-standard-4 \
  --region=europe-west1

# 2. PostgreSQL (Cloud SQL)
gcloud sql instances create marketing-ai-db \
  --database-version=POSTGRES_16 \
  --tier=db-standard-2 \
  --region=europe-west1

# 3. Redis (Memorystore)
gcloud redis instances create marketing-ai-cache \
  --size=1 \
  --region=europe-west1

# 4. Deploy via kubectl
kubectl apply -f infrastructure/kubernetes/
```

### Kubernetes Manifests (em `infrastructure/kubernetes/`)

```yaml
# Deployment, Service, HPA, ConfigMap, Secret
# Inclui auto-scaling: 2-10 réplicas por CPU/memory
```

### Variáveis de Ambiente de Produção

```bash
# Gerar SECRET_KEY segura
python -c "import secrets; print(secrets.token_urlsafe(32))"

# Configurar via Google Secret Manager ou Kubernetes Secrets
kubectl create secret generic marketing-ai-secrets \
  --from-literal=SECRET_KEY="..." \
  --from-literal=OPENAI_API_KEY="sk-..." \
  --from-literal=STRIPE_SECRET_KEY="sk_live_..." \
  --from-literal=META_ACCESS_TOKEN="..."
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
# Trigger: push to main
# Steps: test → build → push to GCR → deploy to GKE
```

---

## Desenvolvimento

### Adicionar Nova Plataforma de Ads

```python
# 1. Criar agent em backend/app/agents/media_buying/
class GoogleAdsAgent:
    async def create_campaign(self, ...) -> dict:
        # Google Ads API integration
        ...

# 2. Registar no orchestrator
from app.agents.media_buying.google_agent import google_agent

if campaign.platform == CampaignPlatform.GOOGLE:
    result = await google_agent.create_campaign(...)

# 3. Adicionar enum
class CampaignPlatform(str, enum.Enum):
    META = "meta"
    GOOGLE = "google"  # já existe
    TIKTOK = "tiktok"  # já existe
```

### Adicionar Novo Tipo de Agente

```python
# backend/app/agents/myagent/my_agent.py
class MyAgent:
    async def run(self, input: dict) -> dict:
        ...

# Registar AgentType enum
class AgentType(str, enum.Enum):
    CREATIVE = "creative"
    MEDIA_BUYING = "media_buying"
    ANALYTICS = "analytics"
    MY_AGENT = "my_agent"  # adicionar aqui
```

### Executar Testes

```bash
cd backend
pytest tests/ -v --cov=app

cd frontend
npm run test
```

---

## Contribuir

1. Fork o repositório
2. Criar branch: `git checkout -b feat/minha-feature`
3. Commit: `git commit -m "feat: adicionar X"`
4. Push: `git push origin feat/minha-feature`
5. Pull Request

---

## Licença

MIT License — ver [LICENSE](LICENSE)

---

## Suporte

- Documentação API: http://localhost:8000/docs
- Issues: GitHub Issues
- Email: support@marketing-ai.com

---

*Construído com FastAPI, Next.js, PostgreSQL e OpenAI.*
