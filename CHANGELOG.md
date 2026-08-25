# CHANGELOG

## [1.1.0] - Production-Grade Hardening Pass

### Added
- **Priority 0 (Data Durability)**: MongoDB connection manager (`config/db.js`), Mongoose schemas (`User`, `Portfolio`, `Order`, `Watchlist`, `AILog`), DB seed script (`npm run db:seed`), and persistent volume in `docker-compose.yml`.
- **Priority 1 (Real Market Data)**: Market data provider integration in `services/marketData.js` with `MARKET_DATA_MODE=live|simulated`.
- **Priority 2 (Security Hardening)**: Production security middleware (`middleware/security.js`) featuring Helmet headers, `cookie-parser` httpOnly JWT cookie delivery, startup secrets validation, and separate AI endpoint rate limiting.
- **Priority 3 (AI Controls & Reliability)**: Token budget hard stops, retry-with-backoff circuit breaker, and admin injection audit logging.
- **Priority 4 (Trade Engine Mutex)**: Per-user concurrency lock (`services/tradeMutex.js`) and dedicated boundary test runner (`tests/riskEngine.test.js`).
- **Priority 6 (Observability & Ops)**: Structured Pino logging (`middleware/logger.js`), `/healthz`, `/readyz`, and Prometheus `/metrics` routes (`routes/health.js`).
- **Priority 7 (Documentation & Handoff)**: Technical docs in `docs/` (`5percent-risk-engine.md`, `aggregation-formulas.md`, `ai-tool-calling.md`), updated `README.md`, and `CHANGELOG.md`.
