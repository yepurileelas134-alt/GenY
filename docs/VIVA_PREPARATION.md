# GenY — Master Viva Preparation & Technical Defense Guide
## Oral Examination Defense for All 63 Kalvium Concepts (25 Mandatory + 38 Optional)

---

## 1. The 60-Second Elevator Pitch

> *"GenY is an enterprise-grade AI-powered stock market learning, research, and paper-trading terminal. It solves the critical problem of retail trader failure by strictly enforcing institutional capital preservation principles—most notably the **5% Single-Trade Risk Rule**, **HHI Sector Diversification**, and **Trade Reflection Journaling**.*
>
> *Architecturally, it features a decoupled multi-tier system: a responsive Vanilla JS/CSS single-page terminal with 60 FPS Canvas charting, an Express.js API gateway with layered security middleware, an autonomous multi-step AI Agent with RAG vector retrieval, and a hybrid dual-store data layer combining an **ACID-compliant Relational SQL engine** for financial balances with a **MongoDB document store** running 5-stage aggregation pipelines for emotional trade reflections.*
>
> *Every single one of the 25 mandatory and 38 optional assessor concepts is implemented in real code and verified by a 39-test automated test suite passing at 100% success."*

---

## 2. Top 5 "Hero Demos" to Show the Examiner First

If the examiner asks you to demonstrate your project, execute these 5 workflows in order:

### Demo 1: Run the Complete Automated Test Suite (39/39 Passing)
- **Command**: `npm.cmd test` (or `npm test`)
- **What it shows**: Instant proof of all 6 test suites running unit, integration, risk engine, live market data, and AI benchmark tests with 100% pass rate.
- **Key Talking Point**: *"We don't just have features; we have regression tests verifying cryptographic hashes, unit vectors, ACID rollbacks, and prompt injection defenses."*

### Demo 2: The 5% Risk Engine Boundary Enforcement
- **Browser Flow**: Open `http://localhost:3001/pages/simulator.html`.
- **Action**: Select stock `RELIANCE` (price $\approx$ ₹2,734). Try to BUY 5 shares (Total: ₹13,674).
- **Result**: Visual alert pops up: `Order rejected by 5% Risk Engine! Trade value exceeds 5% portfolio cap (₹5,000.00).`
- **Code Pointer**: `services/aiAgent.js` (`check_5percent_rule`), `server.js` (lines 657–666).
- **Key Talking Point**: *"This is our core domain differentiator. We physically prevent retail traders from gambling their accounts by enforcing institutional position sizing at the server boundary."*

### Demo 3: Multi-Step Autonomous AI Agent & Tool Calling
- **Browser Flow**: Open `http://localhost:3001/pages/ai-assistant.html`.
- **Action**: Submit prompt: *"Analyze RELIANCE and verify if I can buy 2 shares under my risk limit."*
- **Result**: Watch the agent execute its 4-step loop:
  1. *Perception* (detects `RELIANCE` and risk intent).
  2. *RAG Retrieval* (pulls *"5% Single-Trade Risk Guardrail"* module).
  3. *Tool Calling* (invokes `get_stock_quote` and `calculate_portfolio_risk`).
  4. *Synthesis* (outputs grounded recommendation and token cost accounting).
- **Code Pointer**: `services/aiAgent.js` (`runMultiStepTask`), `POST /api/v1/ai/agent`.

### Demo 4: Dual-Store Persistence (SQL ACID Transactions + MongoDB Aggregations)
- **Code Pointers**:
  - `services/relationalDb.js`: Show `executeTransaction` where balance deduction and order insertion rollback atomically if cash balance is negative. Show `queryOrderAnalytics` executing an `INNER JOIN` between `orders` and `stocks`.
  - `services/mongoDb.js`: Show `aggregateJournalMetrics` executing a 5-stage MongoDB pipeline (`$match` $\to$ `$unwind` $\to$ `$group` $\to$ `$project` $\to$ `$sort`).
- **Key Talking Point**: *"We use SQL for financial balances where ACID guarantees are non-negotiable, and MongoDB for semi-structured trade reflection tags."*

### Demo 5: Live Market WebSocket Feed & Redis Cache-Aside Telemetry
- **Browser / Terminal Flow**: Show terminal logs broadcasting `MARKET_TICK` every 10 seconds.
- **API Call**: `GET /api/v1/cache/stats` returning Redis hit rate and cache statistics.
- **Code Pointer**: `server.js` (lines 225–248, 1104–1121), `services/redisService.js`.

---

## 3. Defense Guide: The 25 Mandatory Concepts

### M1. RESTful endpoint design
- **What is it?** Resource-oriented API architecture using standard HTTP verbs (`GET`, `POST`, `DELETE`).
- **Where in GenY?** `server.js`: `/api/v1/market/*`, `/api/v1/watchlist`, `/api/v1/trades`, `/api/v1/portfolio`, `/api/v1/journal`.
- **Examiner Question**: *"Why did you version your API with `/api/v1/`?"*
- **Model Answer**: *"Versioning ensures backward compatibility so future API updates don't break existing client terminal versions."*

### M2. HTTP status codes used correctly
- **What is it?** Returning semantic HTTP response codes corresponding to the outcome.
- **Where in GenY?** `200` (OK), `201` (Created), `400` (Bad Request), `401` (Unauthorized), `403` (Forbidden), `404` (Not Found), `429` (Too Many Requests), `500` (Server Error).
- **Examiner Question**: *"What code do you return when a trade exceeds the 5% risk cap?"*
- **Model Answer**: *"HTTP 400 Bad Request with error code `RISK_ENGINE_REJECTED` because the payload violates institutional business rules."*

### M3. Request-body validation
- **What is it?** Pre-execution verification that required payload fields exist and meet data type rules.
- **Where in GenY?** `server.js` (`validateBody`, lines 350–366).
- **Examiner Question**: *"Why can't you rely on frontend form validation alone?"*
- **Model Answer**: *"Frontend validation is easily bypassed with cURL or Postman. Server-side validation is authoritative and mandatory for security."*

### M4. Server-side error handling
- **What is it?** Centralized Express error handler catching asynchronous exceptions and preventing process crashes.
- **Where in GenY?** `server.js` (lines 1089–1098).
- **Examiner Question**: *"Do you ever leak stack traces to the client?"*
- **Model Answer**: *"No. Internal stack traces are logged server-side, but the client receives a sanitized `{ success: false, error: { code, message } }` payload."*

### M5. Middleware
- **What is it?** Sequential pipeline functions that inspect and modify HTTP requests before handlers execute.
- **Where in GenY?** Pipeline order: `CORS` $\to$ `JSON Parser` $\to$ `HealthRoutes` $\to$ `RateLimiter` $\to$ `SanitizeInput` $\to$ `VerifyToken` $\to$ `RequireRole` $\to$ `ValidateBody`.
- **Examiner Question**: *"Why is rate limiting placed before token verification?"*
- **Model Answer**: *"To reject DDoS attacks early at the network boundary before spending CPU cycles on cryptographic JWT signature checks."*

### M6. Problem modeling
- **What is it?** Translating real-world domain problems into code abstractions and database entities.
- **Where in GenY?** Modeled entities: `Portfolio`, `Order`, `StockQuote`, `RiskRule`, `TradeJournal`, `AILog` in `models/` and `services/`.
- **Examiner Question**: *"What financial problem does GenY solve?"*
- **Model Answer**: *"Retail traders suffer 90% loss rates due to lack of position sizing and emotional revenge trading. GenY models the 5% risk cap and behavioral journaling to enforce institutional discipline."*

### M7. Password hashing
- **What is it?** Irreversible cryptographic transformation of passwords using a salt.
- **Where in GenY?** `bcryptjs` with 10 salt rounds in `server.js` (lines 496, 540) and `models/User.js`.
- **Examiner Question**: *"Why bcrypt instead of SHA-256?"*
- **Model Answer**: *"SHA-256 is designed to be fast, making it vulnerable to GPU brute-force attacks. Bcrypt has a configurable work factor and per-password salt that makes brute-force infeasible."*

### M8. JWT issuance and verification
- **What is it?** Stateless authentication using HMAC-SHA256 signed JSON Web Tokens.
- **Where in GenY?** Issued in `/api/v1/auth/login`, verified in `verifyToken` middleware (`server.js`, lines 312–334).
- **Examiner Question**: *"What happens if a user alters their role to 'ADMIN' inside their client token?"*
- **Model Answer**: *"The HMAC-SHA256 signature verification fails immediately because the client does not possess the server's `JWT_SECRET`, resulting in HTTP 401 Unauthorized."*

### M9. Role-based authorization checks (RBAC)
- **What is it?** Restricting sensitive resources based on user role assignments.
- **Where in GenY?** `requireRole('ADMIN')` guarding `GET /api/v1/admin/analytics`. Non-admin accounts receive `403 Forbidden`.
- **Examiner Question**: *"What is the difference between 401 and 403?"*
- **Model Answer**: *"401 means Unauthenticated (who are you?). 403 means Forbidden (we know who you are, but you don't have permission)."*

### M10. Input sanitization and injection awareness
- **What is it?** Sanitizing untrusted inputs to prevent XSS and NoSQL injections.
- **Where in GenY?** `sanitizeInput` middleware (`server.js`, lines 286–309) strips `<script>` tags, `<`, `>`, and removes object keys starting with `$`.
- **Examiner Question**: *"Why strip keys starting with `$`?"*
- **Model Answer**: *"Attackers use `$` operators in JSON bodies to execute NoSQL injection attacks like `{ $gt: '' }` to bypass login authentication."*

### M11. Asynchronous API fetching
- **What is it?** Client-side non-blocking HTTP requests using modern `fetch()` with async/await.
- **Where in GenY?** `assets/js/state.js` (`syncPortfolioWithBackend`), `assets/js/nav-component.js`.
- **Examiner Question**: *"How do you handle network errors during fetch?"*
- **Model Answer**: *"All fetch calls are wrapped in `try/catch` blocks with fallback handling and user-facing toast notifications."*

### M12. Client-side routing
- **What is it?** Navigating between views and updating page state without full browser reloads.
- **Where in GenY?** `assets/js/nav-component.js` routes tabs (`?tab=analysis`, `?tab=journal`, `?tab=risk`) and `server.js` clean route aliases.
- **Examiner Question**: *"How does the app preserve route state on refresh?"*
- **Model Answer**: *"It reads `window.location.search` URL parameters on load and activates the corresponding tab dynamically."*

### M13. Controlled form inputs
- **What is it?** Form inputs whose values are bound to and driven by JavaScript state.
- **Where in GenY?** `pages/simulator.html`: Trade quantity and order type inputs trigger real-time total cost and 5% risk preview.
- **Examiner Question**: *"Why use controlled inputs for the trading ticket?"*
- **Model Answer**: *"So the UI can instantly recalculate order value, check risk limits, and update the submit button state on every keystroke."*

### M14. Form validation
- **What is it?** Checking input correctness on both client and server before processing.
- **Where in GenY?** Client checks positive integer quantities and email formats; server `validateBody` enforces mandatory fields.

### M15. Loading and error UI states
- **What is it?** Visual indicators communicating system status during asynchronous operations.
- **Where in GenY?** Shimmer loading skeletons on quote cards (`pages/market.html`), disabled button states, and toast notifications.

### M16. React component composition (Modular Component Architecture)
- **What is it?** Reusable, encapsulated UI building blocks composed into complete views.
- **Where in GenY?** `assets/js/nav-component.js` and `assets/css/style.css`: Composable Stat Cards, Order Tickets, Ticker Bars, and Modal Sheets reused across all 19 views.

### M17. Responsive layout and styling
- **What is it?** Layouts that dynamically adapt across mobile, tablet, and desktop viewports.
- **Where in GenY?** `assets/css/style.css`: CSS Grid and Flexbox with media queries at 1024px, 768px, and 480px.

### M18. useState (State Management)
- **What is it?** A single-source-of-truth reactive state store.
- **Where in GenY?** `assets/js/state.js` (`GenYState`): Maintains virtual cash, holdings, user profile, and persists to `localStorage`.

### M19. useEffect and side effects
- **What is it?** Reactive event subscriptions and external synchronization.
- **Where in GenY?** `window.addEventListener('geny_wallet_updated', ...)` in `assets/js/state.js` and `nav-component.js` updating topbar balances when trades execute.

### M20. JavaScript async/await
- **What is it?** Syntactic sugar over Promises for writing readable asynchronous code.
- **Where in GenY?** Ubiquitously used across `server.js`, `services/aiAgent.js`, `services/marketData.js`, and test suites.

### M21. Unit testing
- **What is it?** Isolated testing of discrete pure functions and modules.
- **Where in GenY?** `tests/unit.test.js` & `tests/riskEngine.test.js`: 12 pure unit tests covering bcrypt, vectors, cache TTL, and transactions.

### M22. Environment variables and secrets management
- **What is it?** Storing sensitive credentials outside source code using environment variables.
- **Where in GenY?** Loaded via `dotenv` in `server.js` from `.env`; template provided in `.env.example`.

### M23. Git workflow
- **What is it?** Team version control conventions with branching, commits, and pull requests.
- **Where in GenY?** `docs/GIT_WORKFLOW.md`, `.gitignore`, preserving active branch `origin/priyanka`.

### M24. Relational schema design with primary and foreign keys
- **What is it?** Relational tables with PKs and FKs enforcing referential integrity.
- **Where in GenY?** `services/relationalDb.js`: `users(id)`, `portfolios(id, user_id)`, `stocks(symbol)`, `orders(id, user_id, stock_symbol)`.

### M25. Database CRUD operations
- **What is it?** Implementing Create, Read, Update, and Delete data operations.
- **Where in GenY?** `services/mongoDb.js` (`createJournal`, `getJournalsByUser`, `updateJournal`, `deleteJournal`) and `server.js` watchlist endpoints.

---

## 4. Defense Guide: Key Optional Concepts

### O1–O10: AI & LLM Engineering
- **RAG & Vector Embeddings (O6)**: Normalized unit vectors computed from curriculum text; cosine similarity finds the closest educational document to ground the AI response (`services/ragEngine.js`).
- **Function Calling (O2)**: AI executes functions from `TOOL_REGISTRY` (`get_stock_quote`, `calculate_portfolio_risk`, `check_5percent_rule`).
- **Multi-Step Agent (O3)**: 4-step loop: Perception $\to$ RAG $\to$ Tool Calling $\to$ Synthesis.
- **Prompt Injection Defense (O5)**: Regex/heuristic filter in `AIAgentService.detectPromptInjection` intercepting "DAN mode" and jailbreaks with HTTP 400.
- **Streaming (O7)**: SSE endpoint `GET /api/v1/ai/stream` for zero perceived latency.
- **Token Accounting (O10)**: Calculates prompt and completion tokens, logs USD cost ($0.0015/1k input, $0.0020/1k output), and enforces 5,000 daily token limits.

### O11–O20: Database Engineering
- **3NF Normalization (O11)**: Decomposes data into `users`, `portfolios`, `stocks`, `orders`, and `transactions` to eliminate transitive dependencies.
- **SQL Joins (O12)**: `INNER JOIN` in `services/relationalDb.js` enriching orders with company names and sectors from the stocks table.
- **ACID Transactions (O16)**: `relationalDb.executeTransaction` uses snapshot isolation and rolls back automatically if balance check constraints are breached.
- **Embedding vs Referencing (O18)**: `models/TradeJournal.js` embeds 1-to-few bounded `lessonTags`, while referencing independent `userId` and `orderId`.
- **MongoDB Aggregation Pipeline (O19)**: 5-stage pipeline (`$match` $\to$ `$unwind` $\to$ `$group` $\to$ `$project` $\to$ `$sort`) in `services/mongoDb.js` computing average AI judge scores per category.

### O21–O38: Advanced Architecture & DevOps
- **Redis Caching (O34)**: Cache-Aside pattern in `services/redisService.js` with 30s TTL on market quotes, observable via `GET /api/v1/cache/stats`.
- **Cron Jobs (O35)**: Background scheduler in `services/cronJobs.js` executing portfolio mark-to-market snapshots (every 10m) and AI quota refreshes (every 60m).
- **WebSockets (O36)**: Native WebSocket server (`/ws`) broadcasting live market price ticks every 10 seconds.
- **Server-Side Rendering (O37)**: `services/ssrService.js` generating pre-rendered HTML cards for SEO at `GET /ssr/stock/:symbol`.
- **Payment Sandbox (O38)**: Stripe/Razorpay simulation with HMAC-SHA256 signature verification in `services/paymentService.js`.
- **Core JS Concepts (O28–O31)**: Dedicated unit tests in `tests/unit.test.js` validating Closures (encapsulation), Hoisting (TDZ vs declarations), Event Loop (microtask priority), and Promises vs Callbacks.
- **Docker (O33)**: Multi-stage lightweight `node:20-alpine` build in `Dockerfile` and `docker-compose.yml`.

---

## 5. Quick-Reference Viva Cheat Sheet

| Question | File to Open | Line Numbers |
|---|---|---|
| *"Where is password hashing?"* | `server.js` | Lines 496, 540 |
| *"Where is JWT verification?"* | `server.js` | Lines 312–334 |
| *"Where is role authorization (RBAC)?"* | `server.js` | Lines 337–347 |
| *"Where is the 5% Risk Engine rule enforced?"* | `server.js` | Lines 657–666 |
| *"Where is the Multi-Step AI Agent?"* | `services/aiAgent.js` | Lines 92–194 |
| *"Where is the RAG Cosine Vector Search?"* | `services/ragEngine.js` | Lines 67–120 |
| *"Where is the Prompt Injection Defense?"* | `services/aiAgent.js` | Lines 74–87 |
| *"Where are ACID SQL Transactions?"* | `services/relationalDb.js` | Lines 76–116 |
| *"Where is the MongoDB Aggregation Pipeline?"* | `services/mongoDb.js` | Lines 103–153 |
| *"Where is the Redis Cache-Aside Service?"* | `services/redisService.js` | Lines 18–43 |
| *"Where is the WebSocket Live Tick Broadcaster?"* | `server.js` | Lines 225–248, 1104–1121 |
| *"Where is Server-Side Rendering (SSR)?"* | `services/ssrService.js` | Lines 8–57 |
| *"Where is the Sandbox Payment Verification?"* | `services/paymentService.js` | Lines 44–64 |
| *"Where are the Core JavaScript Unit Tests?"* | `tests/unit.test.js` | Lines 90–165 |
