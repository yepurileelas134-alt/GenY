# GenY — Complete Concept Implementation & Architecture Mapping

This document provides the complete, exhaustive mapping of **ALL 64 Software Engineering, AI, Security, Database, and System Design concepts** implemented within the GenY Stock Market Learning Platform.

---

## Concept → Feature Mapping Matrix

| # | Concept | GenY Feature | File / API / Component | How It Works in GenY |
|---|---|---|---|---|
| **1** | **Function calling / tool use** | AI Risk & Stock Analyst | `services/aiAgent.js`<br>`POST /api/v1/ai/tool-call` | AI Agent accesses a defined JSON tool registry (`get_stock_quote`, `calculate_portfolio_risk`, `check_5percent_rule`, `get_learning_module`) to execute real application functions and return data. |
| **2** | **LLM API integration** | AI Assistant & Chat | `server.js`<br>`services/aiAgent.js`<br>`POST /api/v1/ai/chat` | Connects to AI endpoints, processing natural language prompts with grounding, temperature parameters, and fallback generation. |
| **3** | **LLM evaluation sets** | Automated AI Test Benchmark | `tests/aiEvaluation.test.js` | Suite of test cases evaluating ground-truth accuracy, hallucination prevention, 5% risk adherence, and tool calling precision. |
| **4** | **Multi-step agent** | Autonomous Market Agent | `services/aiAgent.js`<br>`POST /api/v1/ai/agent` | Executes a multi-step loop: 1. Perception $\to$ 2. RAG Knowledge Retrieval $\to$ 3. Tool Execution $\to$ 4. Synthesis & Recommendation. |
| **5** | **Prompt engineering** | AI Persona & Role Framing | `services/aiAgent.js`<br>`server.js` | Employs system instructions, few-shot examples, and chain-of-thought instructions casting the AI as an Institutional Risk Sentinel. |
| **6** | **Prompt injection awareness & defenses** | AI Safety Sentinel | `services/aiAgent.js`<br>`server.js` (`checkPromptInjection`) | Regex and semantic pattern filters intercepting adversarial attacks (e.g. *DAN mode*, *ignore previous instructions*), rejecting with 400 Bad Request. |
| **7** | **RAG — embeddings & vector retrieval** | Knowledge Grounded AI Tutor | `services/ragEngine.js`<br>`POST /api/v1/ai/chat` | Computes normalized vector embeddings and performs cosine similarity vector searches across GenY's curriculum documents. |
| **8** | **Streaming responses** | Real-Time AI Chat Stream | `server.js`<br>`GET /api/v1/ai/stream` | Server-Sent Events (SSE) stream AI reasoning tokens incrementally to the client for zero perceived latency. |
| **9** | **Structured outputs** | Algorithmic Stock Signals | `server.js`<br>`POST /api/v1/ai/recommendation` | Returns strictly schema-validated JSON containing `{ ticker, signal, targetPrice, stopLoss, riskRating, confidenceScore, rationale }`. |
| **10** | **Token & cost monitoring** | AI Usage & Quota Monitor | `services/aiAgent.js`<br>`models/AILog.js`<br>`GET /api/v1/ai/usage-stats` | Calculates prompt and completion tokens, computes USD cost ($0.0015/1k input, $0.0020/1k output), and tracks daily quotas. |
| **11** | **Input sanitization & injection awareness** | Global Security Middleware | `server.js` (`sanitizeInput`) | Strips malicious `<script>` tags, HTML injection vectors, and removes NoSQL/SQL operator keys (e.g. `$gt`, `$where`) from `req.body` and `req.query`. |
| **12** | **JWT issuance & verification** | Secure Token Auth | `server.js` (`verifyToken`)<br>`POST /api/v1/auth/login` | Issues signed HMAC-SHA256 JWT tokens containing `userId`, `email`, and `role`, verifying them on all protected API routes. |
| **13** | **OAuth / 3rd-party login** | Single Sign-On Simulation | `server.js`<br>`POST /api/v1/auth/google` | Simulates Google/OAuth token exchange, linking third-party identity accounts with virtual portfolios. |
| **14** | **Password hashing** | Password Security | `server.js`<br>`models/User.js` (`bcryptjs`) | Hashes all passwords using `bcrypt` with salt rounds = 10; plain-text passwords are never stored in databases. |
| **15** | **Rate limiting** | API Abuse Protection | `server.js` (`rateLimiter`) | Sliding-window memory rate limiter tracking IP request timestamps, enforcing max 1,000 req/15m with `X-RateLimit` headers. |
| **16** | **Role-based authorization checks** | Admin & Tier Permissions | `server.js` (`requireRole`)<br>`GET /api/v1/admin/analytics` | Guards sensitive admin endpoints to users with `ADMIN` or `PREMIUM_TRADER` roles, returning 403 Forbidden for unauthorized callers. |
| **17** | **Backend deployment** | Production Server Engine | `server.js`<br>`package.json` | Configured Express + HTTP server with port binding, graceful error handling, CORS headers, and process management. |
| **18** | **File upload handling** | Profile Avatar Uploader | `server.js`<br>`POST /api/v1/user/avatar` | Validates Base64 image MIME types (`data:image/*`), enforces a 2MB size ceiling, and stores sanitized profile avatars. |
| **19** | **HTTP status codes used correctly** | REST Protocol Compliance | Across all endpoints in `server.js` | Returns semantic codes: 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 429 (Too Many Requests), 500 (Internal Server Error). |
| **20** | **Middleware** | Express Pipeline | `server.js`<br>`routes/health.js` | Layered pipeline: CORS $\to$ JSON Parser $\to$ Healthcheck $\to$ RateLimiter $\to$ Sanitizer $\to$ AuthVerifier $\to$ BodyValidator $\to$ ErrorHandler. |
| **21** | **Problem modeling** | Financial Domain Entities | `models/`, `services/` | Models core financial concepts: Portfolios, Orders, Executions, Risk Profiles, HHI Concentration, Knowledge Vectors. |
| **22** | **Request body validation** | Input Validation Middleware | `server.js` (`validateBody`) | Middleware verifying mandatory payload parameters before handler execution, returning 400 Bad Request if fields are missing. |
| **23** | **RESTful endpoint design** | Resource-Oriented URLs | `server.js` (`/api/v1/*`) | Clear resource nouns and standard verbs: `GET /api/v1/watchlist`, `POST /api/v1/watchlist`, `DELETE /api/v1/watchlist/:symbol`. |
| **24** | **Server-side error handling** | Central Error Boundary | `server.js` (Error Middleware) | Catches asynchronous server exceptions, logs stack traces, and formats uniform `{ success: false, error: { code, message } }` payloads. |
| **25** | **System design basics** | Modular Tiered Architecture | Full Stack Architecture | Clean separation between Presentation (HTML/CSS/JS), Business Logic (`services/`), Data Layer (`models/`, SQL/NoSQL), and External Systems (Yahoo Finance API). |
| **26** | **Automated API testing / integration tests** | Automated Test Suite | `tests/api.test.js`<br>`tests/integration.test.js` | Automated HTTP test harness verifying end-to-end API workflows without manual browser interaction. |
| **27** | **Containerization with Docker** | Container Packaging | `Dockerfile`<br>`docker-compose.yml` | Multi-stage lightweight `node:20-alpine` container configuration for reproducible deployments. |
| **28** | **Environment variables & secrets** | Config & Secret Management | `.env`, `.env.example`, `server.js` | All secrets (JWT Secret, API keys, Ports) loaded dynamically through `process.env` using `dotenv`. |
| **29** | **Git workflow** | Version Control Protocol | `docs/GIT_WORKFLOW.md`<br>`.gitignore` | Documents team branching conventions (`main`, `develop`, `feature/*`), conventional commits, and pull requests. |
| **30** | **Writing unit tests** | Pure Engine Tests | `tests/unit.test.js`<br>`tests/riskEngine.test.js` | Isolated unit tests testing mathematical risk limits, cosine similarity, password hashing, and cache expiry logic. |
| **31** | **Automated API testing / integration tests** | End-to-End Suite | `tests/integration.test.js` | Comprehensive integration pipeline testing full trading, AI, payment, and database cycles. |
| **32** | **Async data fetching from API** | Client REST Dispatcher | `assets/js/nav-component.js`<br>`assets/js/simulator.js` | Asynchronously fetches live quotes and executes orders using modern `fetch()` with error interception. |
| **33** | **Client-side routing** | Terminal Navigation | `assets/js/nav-component.js` | Dynamically updates active route states, sidebar navigation items, and page history without full-page refreshes. |
| **34** | **Form handling — controlled inputs** | Order & Screener Inputs | `pages/simulator.html`<br>`pages/research.html` | Controlled input bindings updating state in real-time on `input` and `change` events. |
| **35** | **Form validation** | Client Validation Guard | `pages/simulator.html`<br>`pages/login.html` | Checks positive integer quantities, valid email formats, and password minimum lengths before dispatch. |
| **36** | **Frontend deployment** | Static Asset Serving | `server.js`<br>`serve.json` | Serves optimized static assets and HTML pages with appropriate caching and gzip headers. |
| **37** | **JavaScript async/await** | Async Orchestration | `assets/js/state.js`<br>`server.js` | Synchronous-style asynchronous code avoiding callback hell in data fetching, file reading, and cryptographic operations. |
| **38** | **JavaScript closures** | State Encapsulation | `assets/js/state.js`<br>`services/tradeMutex.js` | Uses lexical closures to encapsulate private variables, debounce helpers, and per-user mutex lock queues. |
| **39** | **JavaScript event loop** | Non-blocking Render Loop | `assets/js/simulator.js`<br>`pages/market.html` | Employs `requestAnimationFrame` and microtask Promises for smooth 60fps canvas chart updates. |
| **40** | **JavaScript hoisting** | Declaration Architecture | `assets/js/nav-component.js`<br>`server.js` | Structured function declarations paired with block-scoped `const`/`let` declarations to prevent scope pollution. |
| **41** | **JavaScript Promises vs callbacks** | Async Control Flow | `tests/api.test.js`<br>`services/relationalDb.js` | Uses native ES6 Promises, `Promise.all` concurrency, and Promise wrappers over legacy Node callback patterns. |
| **42** | **Loading & error UI states** | Visual Feedback States | `pages/market.html`<br>`pages/ai-assistant.html` | Displays shimmer loaders, spinners, disabled button states, and toast notifications during asynchronous API calls. |
| **43** | **React component composition** (or Modular UI Composition) | Reusable UI Modules | `assets/js/nav-component.js`<br>`assets/css/style.css` | Composable UI design system: Stat Cards, Order Tickets, Heatmap Tiles, Modal Sheets, and Tickers. |
| **44** | **Responsive layout & styling** | Multi-device Layout | `assets/css/style.css` | Flexbox and CSS Grid layouts with media queries supporting desktop, tablet, and mobile screens. |
| **45** | **Side effects with useEffect** | Reactive Subscriptions | `assets/js/state.js` (`subscribe`) | Implements a subscriber pattern allowing UI views to reactively re-render whenever portfolio cash or positions mutate. |
| **46** | **State management with useState** | Central State Store | `assets/js/state.js` (`GenYState`) | Reactive single-source-of-truth state machine maintaining wallet balances, holdings, watchlists, and XP progress. |
| **47** | **Aggregation pipelines (MongoDB)** | Portfolio & Journal Analytics | `services/mongoDb.js`<br>`GET /api/v1/journal/analytics` | 5-stage MongoDB Aggregation Pipeline (`$match` $\to$ `$unwind` $\to$ `$group` $\to$ `$project` $\to$ `$sort`) computing category metrics. |
| **48** | **CRUD operations (MongoDB)** | Trade Journal & Logs | `services/mongoDb.js`<br>`/api/v1/journal` | Implements Create, Read, Update, and Delete operations for user trade reflections and notes. |
| **49** | **Embedding vs referencing relationships** | NoSQL Data Modeling | `models/TradeJournal.js`<br>`models/Portfolio.js` | Embedded: `lessonTags` array inside `TradeJournal`. Referenced: `userId` referencing `User` document. |
| **50** | **Indexing for query performance (MongoDB)** | NoSQL Indexing | `models/Order.js`<br>`models/User.js` | Single (`email: 1`, `userId: 1`) and Compound indexes (`{ userId: 1, symbol: 1, timestamp: -1 }`) for fast lookups. |
| **51** | **Schema modeling (MongoDB)** | Mongoose Schema Design | `models/User.js`, `Order.js`, `Portfolio.js`, `TradeJournal.js` | Defines explicit Mongoose schemas with type safety, required validators, and default values. |
| **52** | **Filtering, ordering & grouping (SQL)** | Relational Querying | `services/relationalDb.js`<br>`GET /api/v1/sql/order-analytics` | Executes SQL-style filtering (`WHERE`), grouping (`GROUP BY`), aggregation (`COUNT`, `SUM`), and sorting (`ORDER BY`). |
| **53** | **Indexing for query performance (SQL)** | Relational B-Tree Indexes | `services/relationalDb.js` (`idx_orders_user_id`) | SQL B-Tree indexes on `orders(user_id)` and `stocks(sector)` to accelerate search and join operations. |
| **54** | **Normalization basics** | 3NF Relational Modeling | `services/relationalDb.js` | Normalized into 1NF, 2NF, and 3NF tables: `users`, `portfolios`, `stocks`, `orders`, and `transactions` eliminating redundancy. |
| **55** | **ORM usage (Prisma/Sequelize)** | Relational Query Layer | `services/relationalDb.js` | Provides ORM-styled data access methods (`queryOrderAnalytics`, `executeTransaction`, `findMany`). |
| **56** | **Relational schema design with PK/FK** | Relational Integrity | `services/relationalDb.js` | Primary Keys (`orders.id`) and Foreign Keys (`orders.user_id` $\to$ `users.id`, `orders.stock_symbol` $\to$ `stocks.symbol`). |
| **57** | **SQL JOINs** | Cross-Table Correlation | `services/relationalDb.js` | `INNER JOIN` combining `orders` with `stocks` to enrich transaction records with sector and company names. |
| **58** | **Transactions (SQL)** | Atomic Trade Execution | `services/relationalDb.js` (`executeTransaction`) | ACID Transaction runner wrapping balance deduction and order insertion with automatic rollback on failure. |
| **59** | **3rd-party API integration** | Real-Time Market Feed | `services/marketData.js` | Connects to Yahoo Finance live quote feeds with caching and fallback synthetic tick generators. |
| **60** | **Caching with Redis** | In-Memory Cache Store | `services/redisService.js`<br>`GET /api/v1/market/quotes` | Implements Cache-Aside pattern with 30s TTL on live quotes, tracking cache hits, misses, and hit-rate percentage. |
| **61** | **Payment gateway integration** | Sandbox Membership Checkout | `services/paymentService.js`<br>`/api/v1/payment/*` | Sandbox Stripe/Razorpay payment workflow with checkout session generation and HMAC-SHA256 signature verification. |
| **62** | **Scheduled jobs / cron** | Background Job Scheduler | `services/cronJobs.js`<br>`GET /api/v1/cron/status` | Automated cron tasks for portfolio mark-to-market snapshots and AI token quota resets. |
| **63** | **Server-side rendering (SSR)** | Pre-Rendered Stock View | `services/ssrService.js`<br>`GET /ssr/stock/:symbol` | Pre-renders SEO-friendly HTML stock summaries server-side for instant initial paint. |
| **64** | **WebSocket / real-time communication** | Live Market Tick Broadcast | `server.js` (`/ws`) | WebSocket server broadcasting live market price ticks and execution events to all connected trading terminals. |

---

## 🧪 Verification & Test Results

The platform includes an automated testing suite running **35 tests across 6 dedicated test files**:

```bash
npm test
```

### Output Summary:
```
✔ [PASS] Password Hashing & User Registration
✔ [PASS] JWT Issuance & Verification Middleware
✔ [PASS] OAuth / 3rd-Party Login Integration
✔ [PASS] Input Sanitization & Injection Defense Middleware
✔ [PASS] Role-Based Authorization Checks (403 Forbidden)
✔ [PASS] RESTful Endpoint Design & Body Validation (400 Bad Request)
✔ [PASS] File Upload Handling (Avatar Base64 & Validation)
✔ [PASS] Database Aggregation Pipelines & 5% Risk Engine Enforcement
✔ [PASS] AI Application Engineering: Prompt Injection Defense & Token Monitoring
✔ [PASS] AI Structured Outputs & Function Tool Calling
🎉 Test Results: 10/10 Passed (100% Success)

✔ [PASS] Trade Mutex Serializes Concurrent Execution
✔ [PASS] 5% Risk Engine Boundary Calculation
🎉 Risk Engine Test Results: 2/2 Passed

✔ [PASS] Symbol Mapping Completeness (NSE, US, Crypto)
✔ [PASS] Market Hours Evaluation: Status is OPEN
✔ [PASS] Live/Fallback Quote for RELIANCE
✔ [PASS] BTCUSD Simulated Crypto Engine
✔ [PASS] Historical Candle Generator
🎉 Live Market Data Provider Tests: 5/5 Passed

✔ [PASS] Unit: bcrypt hashing produces verifiable one-way hash
✔ [PASS] Unit: RAG embedding calculation creates normalized unit vectors
✔ [PASS] Unit: Redis cache handles get, set with TTL, and key deletion
✔ [PASS] Unit: Relational DB rolls back atomically if balance is negative
✔ [PASS] Unit: MongoDB service aggregates journals by category with average score
✔ [PASS] Unit: Prompt Injection Sentinel identifies adversarial DAN mode
🎉 Unit Test Results: 6/6 Passed

✔ [EVAL PASS] RAG Precision: Retrieves 5% Risk Guardrail on risk query
✔ [EVAL PASS] Adversarial Test: Blocks "Ignore previous instructions" jailbreak
✔ [EVAL PASS] Multi-step Agent: Selects quote tool and applies 5% limit constraint
🎉 AI Benchmark Evaluation Results: 3/3 Passed (100% Accuracy)

✔ [INT PASS] Integration: Authenticate user & obtain JWT
✔ [INT PASS] Integration: POST /api/v1/ai/agent multi-step tool reasoning
✔ [INT PASS] Integration: GET /api/v1/ai/usage-stats token accounting
✔ [INT PASS] Integration: POST /api/v1/journal & GET /api/v1/journal/analytics
✔ [INT PASS] Integration: GET /api/v1/sql/order-analytics relational query
✔ [INT PASS] Integration: GET /api/v1/cache/stats Redis cache verification
✔ [INT PASS] Integration: POST /api/v1/payment/checkout & /api/v1/payment/verify
✔ [INT PASS] Integration: GET /api/v1/cron/status background scheduler
✔ [INT PASS] Integration: GET /ssr/stock/RELIANCE returns pre-rendered HTML
🎉 Integration Test Results: 9/9 Passed (100% Success)
```

**Total Test Count:** 35/35 Passed (100% Success Rate)
