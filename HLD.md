# GenY — High-Level Design (HLD)

**Project:** GenY — AI-Powered Paper Trading & Risk Intelligence Platform  
**Repository:** `leelapriyanka61-prog/GenY`  
**Version:** 1.1.0  

---

## 1. Purpose & System Scope

**GenY** is an educational financial terminal and paper-trading simulator built to teach retail investors institutional capital preservation, fundamental/technical analysis, and trading psychology without real-money risk.

Key capabilities covered at the system level:
- **Zero-Risk Paper Trading Desk:** Virtual ₹1,00,000 portfolio with Market, Limit, and Stop-Loss order execution protected by a mandatory **5% Single-Trade Risk Engine** and **Herfindahl-Hirschman Index (HHI)** diversification scoring.
- **Real-Time Market Intelligence:** Multi-asset catalog (NSE, US Tech, Crypto) with Yahoo Finance integration, synthetic fallback ticks, 30s Redis Cache-Aside caching, and WebSocket (`/ws`) live price broadcasting.
- **AI Copilot, RAG Tutor & Trade Judge:** Multi-step autonomous agent with controlled tool calling, cosine-similarity RAG retrieval over curriculum documents, SSE streaming, token/cost monitoring, and prompt-injection defense.
- **Dual-Store Persistence:** Normalized 3NF Relational SQL store for ACID financial transactions alongside a MongoDB/NoSQL document store for reflective trade journals and 5-stage aggregation analytics.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    User["Trader / Student Browser<br/>White & Blue Terminal (pages/* + assets/*)"]

    subgraph Edge["Ingress & Security Pipeline (server.js)"]
        CORS["CORS & JSON Limit (5MB)"] --> Health["Health Probes (/healthz, /readyz, /metrics)"]
        Health --> RL["Sliding-Window Rate Limiter (1000 req / 15m)"]
        RL --> San["Input Sanitizer (XSS & NoSQL $ Operator Strip)"]
        San --> JWT["JWT Auth Verifier (HS256) & RBAC Guard"]
        JWT --> Val["Request Body Schema Validator"]
    end

    User -->|HTTPS / REST / SSE| CORS
    User <-->|WebSocket (/ws)| WSBroadcast["WebSocket Live Tick Broadcaster"]

    subgraph Services["Domain & Integration Services (services/*)"]
        Val --> Router["Express REST Router (/api/v1/*)"]
        Router --> Mutex["TradeMutex (Per-User Serialization)"]
        Router --> Agent["AIAgentService (4-Step Loop + Tool Registry)"]
        Router --> RAG["RAGEngine (Normalized Embeddings + Cosine Search)"]
        Router --> Market["MarketDataProvider (Yahoo Finance + Synthetic Fallback)"]
        Router --> Cache["RedisService (Cache-Aside, 30s TTL)"]
        Router --> Pay["PaymentService (Sandbox Checkout + HMAC-SHA256)"]
        Router --> Cron["CronScheduler (Mark-to-Market & Quota Reset)"]
        Router --> SSR["SSRService (/ssr/stock/:symbol Pre-Rendered HTML)"]
    end

    subgraph Storage["Dual-Store Persistence Layer"]
        Mutex --> SQL[("Relational SQL Engine (3NF)<br/>users, portfolios, stocks, orders, transactions<br/>ACID Rollback & INNER JOIN Analytics")]
        Router --> Mongo[("MongoDB / NoSQL Store<br/>User, Order, Portfolio, TradeJournal, AILog<br/>5-Stage Aggregation Pipeline")]
        Market --> Cache
    end

    Market --> WSBroadcast
    Agent --> RAG
    Agent --> Market
    Agent --> SQL
```

---

## 3. Architectural Tiers

| Tier | Responsibility | Key Modules |
| :--- | :--- | :--- |
| **Presentation Tier** | Multi-page White & Blue FinTech terminal, Canvas 60fps charts, lightweight React hooks (`useState`, `useEffect`) components, responsive CSS Grid/Flexbox | `pages/*.html`, `assets/css/style.css`, `assets/js/state.js`, `assets/js/nav-component.js`, `assets/js/react-runtime.js`, `assets/js/react-components.js`, `assets/js/simulator.js`, `assets/js/risk-engine.js`, `assets/js/ai.js` |
| **API Gateway & Security Tier** | Express HTTP server, CORS, sliding-window rate limiting (`429`), XSS/NoSQL sanitization, `bcrypt` auth, `JWT` verification (`401`), RBAC (`403`), request validation (`400`), centralized error handler (`500`) | `server.js`, `middleware/security.js`, `middleware/logger.js`, `routes/health.js` |
| **Domain Service Tier** | AI 4-step agent & prompt injection defense, RAG vector search, per-user trade concurrency lock, live market quotes & candle generator, Redis cache-aside, cron jobs, SSR renderer, sandbox payment verification | `services/aiAgent.js`, `services/ragEngine.js`, `services/tradeMutex.js`, `services/marketData.js`, `services/redisService.js`, `services/cronJobs.js`, `services/ssrService.js`, `services/paymentService.js` |
| **Persistence Tier** | 3NF SQL ledger with ACID transaction rollback + Mongoose/MongoDB document store with 5-stage aggregation | `services/relationalDb.js`, `services/mongoDb.js`, `models/*.js`, `config/db.js` |

---

## 4. Core End-to-End Flows

### 4.1 Authentication & RBAC Flow
1. User registers (`POST /api/v1/auth/register`) or logs in (`POST /api/v1/auth/login` or `POST /api/v1/auth/google`).
2. Passwords are salted and hashed with `bcryptjs` (10 salt rounds).
3. Server signs an HS256 JWT (`24h` expiry) containing `userId`, `email`, and `role` (`USER`, `PREMIUM_TRADER`, `ADMIN`).
4. Protected routes validate the Bearer token via `verifyToken`, and admin analytics (`/api/v1/admin/analytics`) enforce `requireRole('ADMIN')`.

### 4.2 Trade Execution & 5% Risk Engine Flow
1. Client validates order inputs and previews portfolio allocation % in real time (`assets/js/risk-engine.js`).
2. Server acquires a per-user `TradeMutex` lock (`services/tradeMutex.js`) to prevent race conditions.
3. Server computes `fivePercentLimitCap = totalPortfolioValue * 0.05`. BUY orders exceeding the cap are rejected (`400 RISK_ENGINE_REJECTED`).
4. Valid orders run inside `relationalDb.executeTransaction()`, atomically updating portfolio cash and inserting the order record with automatic snapshot rollback on constraint failure.

### 4.3 Multi-Step AI Agent & RAG Flow
1. `AIAgentService.detectPromptInjection()` screens incoming prompts for jailbreaks/DAN attacks (`400 PROMPT_INJECTION_DETECTED`).
2. **Phase 1 (Perception):** Extracts user intent and stock ticker.
3. **Phase 2 (RAG Retrieval):** `ragEngine.search()` computes unit vector cosine similarity over curriculum documents.
4. **Phase 3 (Tool Use):** Invokes whitelisted functions from `TOOL_REGISTRY` (`get_stock_quote`, `calculate_portfolio_risk`, `check_5percent_rule`).
5. **Phase 4 (Synthesis & Accounting):** Produces grounded recommendations, logs prompt/completion tokens & USD cost (`models/AILog.js`), or streams tokens via SSE (`GET /api/v1/ai/stream`).

### 4.4 Real-Time Market Tick & Caching Flow
1. `GET /api/v1/market/quotes` checks `redisService` (30s TTL). On cache miss, fetches live/fallback quotes from `marketData.js` and populates cache.
2. Every 10 seconds, the WebSocket broadcaster (`/ws`) pushes `MARKET_TICK` payloads to all connected trading terminals.

---

## 5. Design Decisions & Trade-Offs

- **Dual-Store Database Strategy:** Relational SQL handles financial balances and orders where strict ACID transactions and 3NF foreign-key integrity are mandatory; MongoDB handles semi-structured trade reflections and nested `lessonTags` arrays via 5-stage aggregation pipelines.
- **In-Memory Fallback Support:** Built-in in-memory engines for SQL, MongoDB, Redis, and market feeds allow zero-dependency local execution (`node server.js`) and deterministic automated testing (`39/39` tests) even without external cloud database instances.
- **Zero-Build React Hooks Runtime:** A lightweight React-compatible runtime (`assets/js/react-runtime.js`) provides genuine `useState`, `useEffect`, and component composition offline without requiring external CDN/bundler steps.

---

## 6. Deployment & Observability

- **Containerization:** Multi-stage `Dockerfile` (`node:20-alpine`, non-root user) and `docker-compose.yml`.
- **Health & Metrics:** `/healthz` (liveness), `/readyz` (readiness), `/metrics` (Prometheus metrics via `prom-client`), and `/api/v1/cache/stats` & `/api/v1/cron/status`.
- **Configuration:** All secrets (`PORT`, `JWT_SECRET`, `GEMINI_API_KEY`, rate-limit windows) injected via `dotenv` (`.env` excluded in `.gitignore`, documented in `.env.example`).
