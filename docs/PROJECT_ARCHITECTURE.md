# GenY — System Architecture & Component Design
## Technical Viva & Kalvium Project Assessor Documentation

---

## 1. Executive System Overview

**GenY** is an enterprise-grade, AI-powered stock market learning, research, and paper-trading terminal. It delivers an institutional-grade educational simulation where retail traders master financial risk management—most notably the **5% Single-Trade Risk Rule**, **HHI Sector Diversification**, and **Trade Reflection Journaling**—while interacting with an autonomous AI Analyst and AI Tutor.

The platform is designed around a decoupled, multi-tier architecture featuring:
- **Presentation Tier**: High-performance, responsive HTML5/CSS3/Vanilla JS single-page application (SPA) design with zero framework overhead, 60 FPS Canvas charting, and Server-Sent Event (SSE) / WebSocket streaming.
- **API Gateway & Middleware Pipeline**: Express.js REST gateway enforcing CORS, JSON request-size bounds, sliding-window rate limiting, input sanitization against XSS/NoSQL injections, JWT authentication, and Role-Based Access Control (RBAC).
- **Core Domain Services**:
  - `AIAgentService`: Bounded 4-phase autonomous agent with controlled tool registry and token accounting.
  - `RAGEngine`: Semantic vector search engine utilizing normalized unit embeddings and cosine similarity over financial curricula.
  - `MarketDataProvider`: Resilient market feed with Yahoo Finance integration, multi-asset symbol mapping (NSE/US/Crypto), and synthetic tick fallback.
  - `TradeMutex`: Concurrency serializer preventing race conditions during wallet debits and position updates.
  - `RedisService`: High-speed Cache-Aside store for live quotes with TTL invalidation and hit/miss observability.
  - `PaymentService`: Sandbox Stripe/Razorpay payment gateway with HMAC-SHA256 signature verification.
  - `CronScheduler`: Periodic background engine for mark-to-market snapshots and token quota refreshes.
  - `SSRService`: Server-Side Rendering engine outputting SEO-optimized static HTML cards for stock intelligence.
- **Persistence Tier**: Hybrid Dual-Store architecture:
  - **Relational SQL Engine** (`relationalDb.js`): Normalized 3NF tables with Primary/Foreign keys, ACID transactions, and complex SQL joins/aggregations for authoritative balance sheets and executions.
  - **Document NoSQL Engine** (`mongoDb.js` / Mongoose): Flexible document schemas with embedded tags and compound indexes, supporting 5-stage aggregation pipelines for trade reflections and emotional journaling.

---

## 2. High-Level Architecture Diagram

```mermaid
graph TD
    Client["Client Browser (Trading Terminal SPA)<br/>assets/js/ (nav, state, simulator, ai)"]
    
    subgraph "Edge / Ingress & Middleware Stack"
        CORS["CORS & JSON Limit"] --> Health["Healthz / Readyz (/healthz)"]
        Health --> RateLimit["Sliding-Window Rate Limiter (429)"]
        RateLimit --> Sanitize["Input Sanitizer (XSS & NoSQL $ strip)"]
        Sanitize --> Auth["JWT Verifier & RBAC Guard (401/403)"]
        Auth --> BodyVal["Body Schema Validator (400)"]
    end

    Client -->|HTTP REST / SSE / Static| CORS
    Client <-->|WebSocket (/ws)| WSBroadcaster["WebSocket Live Market Broadcaster"]

    subgraph "Application Domain Services"
        BodyVal --> Routes["REST Endpoints (/api/v1/*)"]
        Routes --> AIAgent["AIAgentService<br/>4-Step Loop & Tool Registry"]
        Routes --> RAG["RAGEngine<br/>Vector Embeddings & Cosine Search"]
        Routes --> MarketData["MarketDataProvider<br/>Yahoo Finance + Fallback"]
        Routes --> TradeMutexLock["TradeMutex<br/>Per-User Serialization Lock"]
        Routes --> Cache["RedisService<br/>Cache-Aside (30s TTL)"]
        Routes --> Payment["PaymentService<br/>Sandbox & HMAC-SHA256"]
        Routes --> Cron["CronScheduler<br/>Snapshots & Quota Resets"]
        Routes --> SSR["SSRService<br/>Stock HTML Generator"]
    end

    subgraph "Dual-Store Persistence Tier"
        TradeMutexLock --> RelDB[("Relational SQL DB<br/>3NF: users, portfolios, stocks, orders<br/>ACID Transactions & SQL Joins")]
        Routes --> MongoDB[("MongoDB / NoSQL Store<br/>TradeJournal, User, Order, AILog<br/>5-Stage Aggregation Pipelines")]
        MarketData --> Cache
    end

    MarketData --> WSBroadcaster
    AIAgent -->|Tool Exec| MarketData
    AIAgent -->|Knowledge Grounding| RAG
    AIAgent -->|5% Limit Check| RelDB
```

---

## 3. Data Flow Lifecycles

### 3.1 Simulated Order Execution with Mutex & 5% Risk Check
1. **Client Dispatch**: User submits BUY order (`symbol='RELIANCE'`, `quantity=10`) from `pages/simulator.html`.
2. **Gateway Defense**: 
   - `rateLimiter` verifies client IP has not exceeded 1,000 requests/15m.
   - `sanitizeInput` strips injection vectors.
   - `verifyToken` validates HMAC-SHA256 JWT signature.
   - `validateBody` guarantees `symbol`, `type`, and `quantity` exist.
3. **Mutex Serialization**: `tradeMutex.runExclusive(userId, ...)` ensures that concurrent requests for the same user cannot cause double-spending or race conditions.
4. **5% Risk Engine Calculation**:
   - `db.getPortfolioAnalytics(userId)` computes `totalPortfolioValue` (Cash + Mark-to-Market Equity).
   - `fivePercentLimitCap = totalPortfolioValue * 0.05`.
   - If `orderValue > fivePercentLimitCap`, the order is rejected immediately with HTTP 400 (`RISK_ENGINE_REJECTED`), teaching capital preservation.
5. **Atomic Relational Transaction**:
   - `relationalDb.executeTransaction()` begins snapshot isolation.
   - Updates user's portfolio cash balance: `balance = balance - orderValue`.
   - Inserts immutable order record into `orders` table.
   - If any balance check fails, all modifications are rolled back atomically.
6. **Persistence & Client Notification**: Order is added to holdings, and a response is returned to update the frontend state store (`GenYState`).

---

### 3.2 AI Multi-Step Autonomous Agent Workflow
1. **Prompt Ingestion**: Trader asks: *"Should I buy RELIANCE shares today and does it fit my risk limits?"*
2. **Prompt Injection Sentinel**: `AIAgentService.detectPromptInjection()` scans for adversarial phrases (DAN mode, jailbreak, ignore instructions). If detected, returns HTTP 400.
3. **Step 1 — Perception**: Agent parses intent, identifies ticker `RELIANCE` and risk inquiry.
4. **Step 2 — RAG Retrieval**: `ragEngine.search(prompt, 1)` executes cosine similarity against embedded curriculum vectors, retrieving the authoritative *"5% Single-Trade Risk Guardrail"* document.
5. **Step 3 — Tool Invocation**:
   - Agent executes `get_stock_quote({ symbol: 'RELIANCE' })` via `TOOL_REGISTRY`.
   - Agent executes `calculate_portfolio_risk({ userId })` to inspect trader's buying power.
6. **Step 4 — Synthesis & Structured Recommendation**:
   - Evaluates momentum, P/E ratio (<45), and computes exact 5% order size limit.
   - Produces structured output containing `{ decision, stockAnalysis, riskSummary, ragGrounding, agentSteps }`.
7. **Token & Cost Accounting**: Prompt and completion tokens are calculated; cost is logged in `db.aiLogs` ($0.0015/1k input, $0.0020/1k output).

---

### 3.3 Real-Time Market Ticks Broadcast
1. Every 10 seconds, `server.js` queries `getMarketQuotes()`.
2. `redisService.get('market_quotes_all')` checks for fresh cached quotes; if expired, queries `MarketDataProvider` and refreshes cache with 30s TTL.
3. WebSocket Server (`/ws`) broadcasts a JSON tick payload (`event: 'MARKET_TICK'`) to all active browser sessions.
4. Terminal interfaces update market ticker bars and price indicators without manual browser refresh.

---

## 4. Trust Boundaries & Security Architecture

| Boundary | Untrusted Zone | Trusted Zone | Mitigation Control |
|---|---|---|---|
| **Client-to-Server** | Browser DOM, Query params, Request body | Express Gateway | `sanitizeInput` (XSS/NoSQL), `validateBody`, `rateLimiter`, `helmet` HTTP headers |
| **Authentication** | Client-supplied tokens | Server Auth Context | Cryptographic HMAC-SHA256 JWT signature verification with 24h expiration |
| **Authorization** | Normal Users (`USER`) | Admin Operations (`ADMIN`) | `requireRole('ADMIN')` middleware returning HTTP 403 Forbidden |
| **Model/LLM Input** | User prompts, Webhook payloads | AI Agent Context | `AIAgentService.detectPromptInjection` regex and heuristic filter |
| **Financial Ledger** | Concurrent API calls | User Balances & Orders | `TradeMutex` per-user lock queue + Relational ACID transaction rollback |
| **File Uploads** | User avatar Base64 uploads | Storage Layer | MIME validation (`data:image/*`) + 2MB hard size limit |
| **Payment Gateway** | Webhook callbacks | User Subscriptions | HMAC-SHA256 signature verification with secret key |

---

## 5. Directory Structure Mapping

```
GenY/
├── assets/
│   ├── css/style.css               # Composable design system, CSS Grid/Flexbox, responsive media queries
│   └── js/
│       ├── ai.js                   # AI chat interface, SSE streaming consumer, recommendation renderers
│       ├── auth.js                 # Client authentication handlers, JWT storage, form validations
│       ├── nav-component.js        # Universal sidebar & header component, client routing
│       ├── risk-engine.js          # Client-side 5% risk calculation & visual breach gauges
│       ├── simulator.js            # Trading simulator, controlled inputs, 60 FPS Canvas chart loop
│       └── state.js                # GenYState single-source-of-truth, reactive event bus, fetch dispatcher
├── config/
│   └── db.js                       # Mongoose MongoDB connection manager with offline in-memory fallback
├── docs/                           # Assessor & Technical Viva Documentation
│   ├── PROJECT_ARCHITECTURE.md    # System topology, data flows, trust boundaries
│   ├── ASSESSOR_CONCEPT_MATRIX.md # Exhaustive mapping of all 63 Kalvium concepts
│   ├── DATABASE_DESIGN.md         # Relational 3NF & MongoDB NoSQL schema, indexes, transactions
│   ├── API_DOCUMENTATION.md       # Comprehensive REST API reference, schemas, status codes
│   ├── AI_ENGINEERING.md          # Multi-step agent, RAG vectors, tool calling, token monitoring
│   ├── SECURITY.md                # JWT, bcrypt, RBAC, rate limiting, sanitization, threat models
│   ├── TESTING.md                 # Test suite documentation, commands, verification results
│   ├── DEPLOYMENT.md              # Docker, PM2, environment variables, health checks
│   └── VIVA_PREPARATION.md        # Oral examination questions, code pointers, demo scripts
├── middleware/
│   ├── logger.js                   # Pino structured request logger
│   └── security.js                 # Helmet security headers & CORS policy
├── models/                         # Mongoose NoSQL Document Schemas & Indexes
│   ├── AILog.js                    # Token usage, cost accounting, injection log schema
│   ├── Order.js                    # Simulated orders schema with compound index { userId: 1, symbol: 1 }
│   ├── Portfolio.js                # Embedded holding map schema with validation
│   ├── TradeJournal.js             # Embedded lessonTags subdocuments + referenced userId/orderId
│   ├── User.js                     # User schema with bcrypt password, role enum, email index
│   └── Watchlist.js                # User watchlist symbols schema
├── pages/                          # Multi-View Terminal HTML Pages
│   ├── ai-assistant.html           # AI Analyst & Tutor terminal
│   ├── dashboard.html              # Main terminal overview, holdings, net P&L, risk gauge
│   ├── learning.html               # Financial academy, challenges, XP, quiz modules
│   ├── login.html                  # Controlled authentication login form
│   ├── market.html                 # Market explorer, stock analysis, live quote cards
│   ├── portfolio.html              # Portfolio holdings, trade journal reflection, risk center
│   ├── register.html               # Registration form with client-side validation
│   ├── research.html               # Stock screener, economic calendar, financial news
│   ├── simulator.html              # Paper trading execution interface with 5% risk validator
│   └── watchlist.html              # Watchlist manager with CRUD operations
├── routes/
│   └── health.js                   # /healthz, /readyz, /metrics endpoints
├── services/                       # Application Business Logic & Providers
│   ├── aiAgent.js                  # Multi-step agent, tool registry, prompt injection scanner
│   ├── cronJobs.js                 # Periodic background scheduler (snapshots & token refreshes)
│   ├── marketData.js               # Yahoo Finance provider, multi-market mapping, historical candles
│   ├── mongoDb.js                  # NoSQL CRUD service, 5-stage aggregation pipeline simulator
│   ├── paymentService.js           # Sandbox Stripe/Razorpay payment gateway with HMAC verification
│   ├── ragEngine.js                # Curriculum embeddings, Cosine vector similarity search
│   ├── redisService.js             # In-memory Redis Cache-Aside provider with TTL & metrics
│   ├── relationalDb.js             # 3NF relational engine, PK/FK, SQL JOINs, ACID transactions
│   ├── ssrService.js               # Server-Side Rendering HTML generator for SEO
│   └── tradeMutex.js               # Mutex lock serializer for concurrency safety
├── tests/                          # Automated Verification Test Suite (39 Tests / 6 Suites)
│   ├── aiEvaluation.test.js        # AI benchmark: RAG precision, jailbreak defense, tool accuracy
│   ├── api.test.js                 # 10 Mandatory concepts REST API integration tests
│   ├── integration.test.js         # Full system end-to-end integration test suite
│   ├── marketData.test.js          # Market data provider, candles, hours, symbol mapping tests
│   ├── riskEngine.test.js          # Mutex concurrency serialization & 5% boundary tests
│   └── unit.test.js                # Pure unit tests (bcrypt, vector, cache, SQL tx, JS core concepts)
├── Dockerfile                      # Multi-stage lightweight node:20-alpine container
├── docker-compose.yml              # Local orchestration configuration
├── package.json                    # Dependencies, scripts (npm test, npm start, npm run db:seed)
├── server.js                       # Enterprise backend server (Express, WS, REST, Middleware)
└── .env.example                    # Template environment variable configuration
```
