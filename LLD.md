# GenY — Low-Level Design (LLD)

**Project:** GenY — AI-Powered Paper Trading & Risk Intelligence Platform  
**Repository:** `leelapriyanka61-prog/GenY`  
**Version:** 1.1.0  

---

## 1. Module & File Breakdown

### 1.1 Backend Modules (`server.js`, `services/`, `models/`, `middleware/`, `routes/`)
- **`server.js`**: Express app initialization, HTTP + WebSocket (`/ws`) server, middleware pipeline (`cors`, `express.json`, `rateLimiter`, `sanitizeInput`, `verifyToken`, `requireRole`, `validateBody`), REST routes (`/api/v1/*`), static serving, clean URL aliases (`/dashboard`, `/market`, `/simulator`, etc.), and centralized error boundary.
- **`services/tradeMutex.js`**: Closure-based per-user promise queue (`runExclusive(userId, fn)`) serializing concurrent trades.
- **`services/marketData.js`**: `STOCK_CATALOG` (NSE, US Tech, Crypto), Yahoo Finance HTTP adapter, `isMarketOpen()`, `getQuote()`, `getMarketQuotes()`, and `generateHistoricalCandles()`.
- **`services/relationalDb.js`**: `RelationalDatabase` class implementing 3NF tables (`users`, `portfolios`, `stocks`, `orders`, `transactions`), B-Tree style indexes (`idx_orders_user_id`, `idx_orders_created_at`, `idx_stocks_sector`), `executeTransaction()` with snapshot rollback, `queryOrderAnalytics()` (`WHERE` -> `INNER JOIN` -> `GROUP BY` -> `HAVING` -> `ORDER BY`), and ORM query helpers (`orm.stock.findMany`, `orm.portfolio.findUnique`, `orm.order.findMany`).
- **`services/mongoDb.js`**: `MongoDBService` implementing CRUD (`createJournal`, `getJournalById`, `getJournalsByUser`, `updateJournal`, `deleteJournal`), user index (`indexes.byUserId`), and 5-stage `aggregateJournalMetrics(userId)` (`$match` -> `$unwind` -> `$group` -> `$project` -> `$sort`).
- **`services/aiAgent.js`**: `TOOL_REGISTRY`, `detectPromptInjection()`, `runMultiStepTask()` (4-phase loop), and token/cost accounting.
- **`services/ragEngine.js`**: Vocabulary tokenization, normalized unit vector `_computeEmbedding(text)`, cosine similarity scoring, and `search(query, topK)`.
- **`services/redisService.js`**: `get()`, `set(key, val, ttlSeconds)`, `del()`, and `getStats()` tracking hits, misses, and hit rate.
- **`services/paymentService.js`**: `createCheckoutSession()` and `verifyPaymentSignature()` using HMAC-SHA256 verification.
- **`services/cronJobs.js`**: Scheduled portfolio mark-to-market snapshot & AI quota reset jobs with `getJobStatus()`.
- **`services/ssrService.js`**: `renderStockCard(stock)` returning complete pre-rendered HTML for `/ssr/stock/:symbol`.
- **`models/*.js`**: Mongoose schemas (`User.js`, `Order.js`, `Portfolio.js`, `TradeJournal.js`, `Watchlist.js`, `AILog.js`) with compound indexes and embedded/referenced relationships.

### 1.2 Frontend Modules (`assets/js/`, `assets/css/`, `pages/`)
- **`assets/css/style.css`**: White & Royal Blue design tokens (`#FFFFFF`, `#F1F5F9`, `#2563EB`, `#0284C7`, `#16A34A`, `#DC2626`), responsive breakpoints (`1440px`, `1120px`, `900px`, `768px`, `480px`), shimmer skeletons, tables, and modal styles.
- **`assets/js/state.js`**: `GenYState` store managing per-user wallet, holdings, transactions, watchlists, price alerts, challenges, gamification XP/levels, Investor Learning DNA, settings, and backend synchronization (`syncPortfolioWithBackend`, `executeBackendTrade`).
- **`assets/js/simulator.js`**: `GenYSimulator` real-time client tick loop (`2800ms`), synthetic candle generator, alert trigger evaluator, and pending limit/stop order auto-execution (`processPendingOrders`).
- **`assets/js/risk-engine.js`**: `GenYRiskEngine.checkTradeRisk(symbol, qty, price)` and `calculatePortfolioRiskMetrics()` (HHI concentration index, sector weights, diversification score).
- **`assets/js/react-runtime.js` & `assets/js/react-components.js`**: React-compatible `createElement`, `useState`, `useEffect`, `createRoot` powering the composable `QuickOrderWidget` (`PositionSizingGauge` + `TradeStatusAlert`) on `pages/dashboard.html`.
- **`assets/js/nav-component.js`**: `GenYNav` sidebar, topbar, currency toggle, WebSocket `/ws` listener, `Ctrl+K` global search modal, and notifications center.
- **`assets/js/auth.js` & `assets/js/ai.js`**: Client authentication helpers (Google OAuth modal, password strength) and AI tutor/judge/news-impact renderers.

---

## 2. Database Schema & ERD

```mermaid
erDiagram
    USERS ||--|| PORTFOLIOS : owns
    USERS ||--o{ ORDERS : places
    STOCKS ||--o{ ORDERS : references
    ORDERS ||--|| TRANSACTIONS : settles
    USERS ||--o{ TRADE_JOURNALS : writes

    USERS {
        string id PK
        string email UK
        string name
        string password_hash
        string role
        timestamp created_at
    }
    PORTFOLIOS {
        string id PK
        string user_id FK
        float cash_balance
        string currency
    }
    STOCKS {
        string symbol PK
        string name
        string sector
        float price
        float pe
    }
    ORDERS {
        string id PK
        string user_id FK
        string stock_symbol FK
        string type
        int quantity
        float price
        timestamp created_at
    }
    TRADE_JOURNALS {
        string id PK
        string userId FK
        string orderId FK
        string symbol
        string thesis
        string emotionalState
        array lessonTags "Embedded [{tag, category}]"
        int aiJudgeScore
    }
```

### 2.1 Relational ACID Transaction Contract (`services/relationalDb.js`)
```javascript
executeTransaction(transactionFn):
  1. Snapshot maps: { users, portfolios, orders, transactions }
  2. Provide txContext: insertOrder, updatePortfolioBalance, insertTransaction
  3. Enforce constraint: if (newBalance < 0) throw 'INSUFFICIENT_FUNDS_SQL_CHECK_CONSTRAINT'
  4. On error: restore all 4 table Maps from snapshot and throw 'TRANSACTION_ROLLED_BACK'
```

### 2.2 MongoDB 5-Stage Aggregation Pipeline (`services/mongoDb.js`)
```text
aggregateJournalMetrics(userId):
  Stage 1 ($match)   -> Filter journals where doc.userId === userId
  Stage 2 ($unwind)  -> Flatten embedded lessonTags array per entry
  Stage 3 ($group)   -> Group by tag.category; collect aiJudgeScore[] & unique tags
  Stage 4 ($project) -> Compute averageJudgeScore (rounded to 1 decimal) & totalLoggedEntries
  Stage 5 ($sort)    -> Sort descending by totalLoggedEntries
```

---

## 3. Sequence Diagram: Paper Trade Execution

```mermaid
sequenceDiagram
    actor Trader
    participant UI as simulator.html / React Widget
    participant Risk as GenYRiskEngine
    participant API as POST /api/v1/trades
    participant Mutex as TradeMutex
    participant SQL as RelationalDB

    Trader->>UI: Enter symbol, qty, thesis & click BUY
    UI->>Risk: checkTradeRisk(symbol, qty, price)
    alt Trade Value > 5% Cap
        Risk-->>UI: { allowed: false, maxAllowedQty }
        UI-->>Trader: Show 5% Risk Warning & disable submit
    else Within 5% Cap
        UI->>API: POST /api/v1/trades (Bearer JWT)
        API->>Mutex: runExclusive(userId)
        API->>API: Re-verify 5% cap on server (authoritative)
        API->>SQL: executeTransaction(deduct cash + insert order)
        SQL-->>API: Commit OK
        API-->>UI: 200 OK { cashBalance, holdings }
        UI->>UI: syncPortfolioWithBackend() + dispatch geny_portfolio_updated
    end
```

---

## 4. API Endpoint Specification Summary

| Method & Path | Auth | Validation / Guards | Success Status |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/register` | Public | `email`, `name`, `password` (`bcrypt` hash) | `201 Created` |
| `POST /api/v1/auth/login` | Public | `email`, `password` -> HS256 JWT | `200 OK` / `401` |
| `POST /api/v1/auth/google` | Public | `email`, `name` -> OAuth simulation | `200 OK` |
| `GET /api/v1/auth/me` | JWT | `verifyToken` | `200 OK` / `401` |
| `GET /api/v1/market/quotes` | Public | Redis 30s Cache-Aside | `200 OK` |
| `GET /api/v1/market/quote/:symbol` | Public | `404` if ticker invalid | `200 OK` |
| `GET /api/v1/portfolio` | JWT | Aggregates holdings, P&L, HHI, 5% cap | `200 OK` |
| `POST /api/v1/portfolio/reset` | JWT | Resets cash to ₹1,00,000 & clears holdings | `200 OK` |
| `POST /api/v1/trades` | JWT | `TradeMutex` + 5% Cap + ACID SQL Tx | `200 OK` / `400` |
| `GET/POST/DELETE /api/v1/watchlist` | JWT | Symbol validation | `200 OK` |
| `POST /api/v1/user/avatar` | JWT | `data:image/*` MIME & 2MB limit | `200 OK` / `400` |
| `POST /api/v1/ai/chat` | JWT | Prompt injection check + RAG + token log | `200 OK` / `400` |
| `POST /api/v1/ai/agent` | JWT | 4-step loop + `TOOL_REGISTRY` | `200 OK` / `400` |
| `GET /api/v1/ai/stream` | JWT | SSE chunked streaming (`text/event-stream`) | `200 OK` |
| `POST /api/v1/ai/recommendation` | JWT | Structured JSON signal schema | `200 OK` |
| `POST /api/v1/ai/tool-call` | JWT | Direct `TOOL_REGISTRY` invocation | `200 OK` / `400` |
| `GET /api/v1/ai/usage-stats` | JWT | Token & USD cost accounting | `200 OK` |
| `POST/GET /api/v1/journal` | JWT | MongoDB CRUD | `201` / `200 OK` |
| `GET /api/v1/journal/analytics` | JWT | 5-Stage MongoDB Aggregation | `200 OK` |
| `GET /api/v1/sql/order-analytics` | JWT | SQL `INNER JOIN` + `GROUP BY` + `ORDER BY` | `200 OK` |
| `GET /api/v1/cache/stats` | JWT | Redis hits, misses, hitRate | `200 OK` |
| `POST /api/v1/payment/checkout` & `/verify` | JWT | Sandbox checkout + HMAC-SHA256 verification | `200 OK` |
| `GET /api/v1/cron/status` | JWT | Background cron job schedule & run history | `200 OK` |
| `GET /ssr/stock/:symbol` | Public | Server-side rendered HTML stock card | `200 OK` / `404` |
| `GET /api/v1/admin/analytics` | JWT + `ADMIN` | `requireRole('ADMIN')` | `200 OK` / `403` |

---

## 5. Verification & Automated Test Mapping (`npm.cmd test`)

All 39 automated checks across 6 test files verify the LLD contracts:
- `tests/api.test.js` (10/10): Auth, bcrypt, JWT, OAuth, XSS/NoSQL sanitization, RBAC 403, body validation 400, avatar upload, 5% risk rejection, AI tools & structured outputs.
- `tests/riskEngine.test.js` (2/2): TradeMutex serialization and 5% boundary math.
- `tests/marketData.test.js` (5/5): NSE/US/Crypto mapping, market hours, quotes, candle generation.
- `tests/unit.test.js` (10/10): bcrypt, unit vector magnitude, Redis TTL, SQL ACID rollback, MongoDB aggregation, prompt injection detection, JS closures, hoisting/TDZ, event loop microtasks, Promises vs callbacks.
- `tests/aiEvaluation.test.js` (3/3): RAG retrieval precision, jailbreak blocking, multi-step tool selection.
- `tests/integration.test.js` (9/9): End-to-end auth -> AI agent -> usage stats -> MongoDB journal -> SQL analytics -> Redis stats -> payment checkout/verify -> cron status -> SSR HTML.
