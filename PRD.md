# GenY — Product Requirements Document (PRD)

**Product Name:** GenY — AI-Powered Paper Trading & Financial Learning Terminal  
**Version:** 1.1.0  
**Target Users:** Student Investors, Beginner Retail Traders, Quantitative Finance Learners  

---

## 1. Problem Statement

Retail stock market beginners experience high capital loss rates due to three recurring behaviors:
1. **Over-Sizing Positions:** Placing 30%–100% of capital into a single volatile stock, leading to unrecoverable drawdowns.
2. **Emotional Decision Making (FOMO):** Buying stocks without fundamental or technical validation and failing to document exit rules.
3. **Theory-Practice Disconnect:** Learning financial concepts (P/E, RSI, MACD, HHI) in isolation without applying them in a live market terminal.

**GenY** solves this by unifying an institutional-grade paper trading simulator, strict automated risk guardrails (the **5% Risk Rule**), an interactive financial curriculum, and an AI mentor inside a clean **White & Royal Blue** trading terminal.

---

## 2. Target Personas

| Persona | Goal | Core GenY Workflows Used |
| :--- | :--- | :--- |
| **Beginner Learner** | Understand stock market basics without risking real savings | Login -> Learning Academy -> Concept Quizzes -> Guided Paper Trade |
| **Active Paper Trader** | Practice technical & fundamental setups with ₹1,00,000 virtual funds | Global Markets -> 8-Tab Stock Analysis -> Paper Trading Desk -> Portfolio & Trade Journal |
| **Admin / Mentor** | Monitor system telemetry, user counts, and risk adherence | Admin Demo Login -> RBAC Analytics & Settings System Telemetry |

---

## 3. Functional Requirements

### FR-1: Authentication & User Onboarding
- **First-Screen Login:** Unauthenticated visits to `/` or any terminal page redirect cleanly to `pages/login.html`.
- **Auth Methods:** Email/Password Sign In, Registration (`pages/register.html`) with validation, Forgot/Reset Password flow, simulated Google OAuth SSO, and 1-Click Demo Login (`Demo Trader` and `Admin Account`).
- **Session Security:** Passwords hashed with `bcrypt`; sessions secured by HS256 JWT tokens stored with client/server verification.

### FR-2: Command Center Dashboard (`pages/dashboard.html`)
- Displays 6 live metric cards: Portfolio Value, Available Cash, Invested Capital, Today's P&L, Overall P&L, and 5% Risk Status.
- Interactive Portfolio Performance Chart with timeframe selectors (`1D`, `1W`, `1M`, `3M`, `1Y`, `ALL`), NIFTY 50 benchmark overlay toggle, and hover crosshairs.
- Tabbed asset desk (`Active Holdings`, `Watchlist`, `Top Gainers`, `Top Losers`, `Recent Activity`) with zero empty/broken views.
- Embedded **React Quick Paper Trade** widget (`useState` + `useEffect`) for instant 5%-guarded execution.

### FR-3: Global Markets & 8-Tab Stock Analysis (`pages/market.html`)
- Global market ticker strip (NIFTY 50, SENSEX, S&P 500, NASDAQ, DOW JONES, FTSE 100, DAX, NIKKEI 225, HANG SENG).
- Market Movers & Liquidity Leaders (`Gainers`, `Losers`, `Most Active`), Sector Performance, and interactive Market Heatmap.
- 8-Tab Stock Analysis Hub: `Overview`, `Chart & Indicators` (Candlestick/Line/Area + SMA/EMA/RSI/MACD/Bollinger/Volume), `Fundamentals`, `Technicals`, `Financials`, `News & Sentiment`, `Peers Matrix`, `AI Deep Analysis`, plus Watchlist toggle and SSR Stock Card link.

### FR-4: Paper Trading Desk & 5% Risk Engine (`pages/simulator.html`)
- Supports `BUY` and `SELL` across `MARKET`, `LIMIT`, and `STOP_LOSS` order types with quick-quantity buttons including `Max 5% Qty`.
- Live 5% Risk Engine validation: automatically blocks any `BUY` order exceeding the user's configured risk cap (default `5%` of total portfolio value) and explains the exact maximum allowed shares.
- Pending Limit/Stop orders automatically fill in the background when simulated price ticks cross the target price.

### FR-5: Portfolio, Trade Journal & AI Trade Judge (`pages/portfolio.html`)
- Mark-to-market holdings table with unrealized P&L and direct Buy/Sell shortcuts.
- Sector Concentration & HHI Diversification scoring.
- Trade Journal with modal post-trade reflection editor (persisting to both local state and MongoDB `/api/v1/journal`) and **AI Trade Judge** scoring (Risk Guard, Position Sizing, Entry Discipline).
- Live SQL `INNER JOIN` order analytics and MongoDB 5-stage aggregation summary in the Risk Center tab.

### FR-6: Watchlists, Screener, AI Copilot, Learning, Community, Profile & Settings
- **Watchlists & Alerts (`pages/watchlist.html`):** Multi-category watchlists (create lists, add/remove symbols) and automated price target alerts (`ABOVE`/`BELOW`).
- **Research & Screener (`pages/research.html`):** Filter by Market, Sector, Max P/E, Min ROE, and 24h Momentum with presets and CSV export; News & AI Impact Analyzer; Economic Calendar.
- **AI Copilot & Analyst (`pages/ai-assistant.html`):** RAG concept tutor, 4-step Multi-Step Agent, SSE live streaming mode, prompt injection defense, live token/quota monitor, and structured algorithmic stock signals.
- **Learning Academy (`pages/learning.html`):** 4 curriculum tracks, interactive lessons & diagrams, 3-question concept quizzes awarding XP, 6-pillar Investor Learning DNA, and claimable Practical Challenges.
- **Community (`pages/social.html`):** Publish strategy notes with ticker tags, persistent likes, replies, and bookmarks.
- **Profile & Settings (`pages/profile.html`, `pages/settings.html`):** Base64 image avatar upload (MIME + 2MB validation), Sandbox Pro Checkout (`POST /api/v1/payment/checkout` + `/verify`), risk threshold / currency / default market preferences, account reset, and live Redis/Cron/RBAC telemetry.

---

## 4. Non-Functional Requirements

- **Security:** Sliding-window rate limiting (`1,000 req / 15m`), recursive XSS & NoSQL `$` operator input sanitization, HMAC-SHA256 JWT auth, RBAC (`403 Forbidden`), and prompt-injection blocking (`400`).
- **Visual & UX Standards:** Consistent White & Royal Blue color system (`#FFFFFF`, `#F1F5F9`, `#2563EB`), tabular numerals for zero ticker jitter, responsive breakpoints from 480px mobile to 1600px desktop.
- **Reliability & Concurrency:** Per-user `TradeMutex` lock and relational ACID transaction rollback prevent double-spending or negative balances.
- **Testability:** Full automated verification via `npm.cmd test` (`39/39` passing tests across unit, risk engine, market data, API security, AI evaluation, and integration suites).

---

## 5. Success Criteria

1. New user lands on Login, signs in seamlessly (including 1-click Demo login), and navigates all pages without dead ends or empty states.
2. Oversized BUY orders (>5% portfolio value) are consistently blocked on both client and server.
3. All 63 engineering concepts are implemented, mapped in `CONCEPT_IMPLEMENTATION.md` & `docs/ASSESSOR_CONCEPT_MATRIX.md`, and verified by `39/39` passing tests.
