# GenY — Deployment & DevOps Engineering Guide
## Multi-Stage Docker, Process Management, Health Probes, and Production Hosting

---

## 1. Production Architecture & Environment Configuration

The GenY platform is structured as an enterprise Node.js microservice capable of running standalone, within Docker containers, or across cloud PaaS providers (Render, Railway, AWS ECS).

### 1.1 Environment Variables Reference

| Variable Name | Required | Default Value | Description |
|---|:---:|---|---|
| `PORT` | Optional | `3001` | TCP port for HTTP REST, SSE, and WebSocket listeners |
| `NODE_ENV` | Required | `development` / `production` | Runtime mode controlling logging verbosity |
| `JWT_SECRET` | Required | *Secure secret string* | Cryptographic HMAC-SHA256 signature key |
| `GEMINI_API_KEY` | Optional | `mock_gemini_api_key...` | LLM API credentials for generative reasoning |
| `MONGODB_URI` | Optional | `mongodb://127.0.0.1:27017/geny_db` | Connection URI for MongoDB document store |
| `RATE_LIMIT_WINDOW_MS` | Optional | `900000` (15 mins) | Sliding-window duration for abuse protection |
| `RATE_LIMIT_MAX` | Optional | `1000` | Maximum allowable requests per IP window |
| `PAYMENT_WEBHOOK_SECRET` | Optional | `whsec_geny_sandbox_test_2026` | HMAC signature key for payment webhook verification |

A sanitized template is maintained at `.env.example`.

---

## 2. Docker Containerization

### 2.1 Multi-Stage Dockerfile (`Dockerfile`)
The application uses a **multi-stage build** to create a lightweight, hardened production image:

```dockerfile
# Stage 1: Build & Dependency Resolution
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

# Stage 2: Hardened Runtime Container
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
COPY --from=builder /app ./
EXPOSE 3001
USER node
CMD ["node", "server.js"]
```

**Security & Optimization Highlights**:
- **Lightweight Base**: Alpine Linux (`node:20-alpine`) keeps image size below 150MB.
- **Least-Privilege User**: Runs under the unprivileged `node` user instead of `root`.
- **Clean Layering**: Build dependencies and developer tools are discarded in the runner stage.

### 2.2 Docker Compose Orchestration (`docker-compose.yml`)
```yaml
version: '3.8'

services:
  geny-app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - NODE_ENV=production
      - JWT_SECRET=geny_super_secret_jwt_token_key_2026_kalvium
    restart: always
```

**Commands**:
```bash
# Build and start container in detached mode
docker compose up -d --build

# View container logs
docker compose logs -f

# Stop container
docker compose down
```

---

## 3. Database Seeding & Initialization

To seed the initial administrative accounts, demonstration portfolios, holdings, and watchlists:

```bash
npm run db:seed
```

The seeder connects to MongoDB (if configured) or populates the in-memory store with demo accounts:
- **Demo Trader**: `yepuri.leela.s.134@kalvium.community` / `Password123!` (Role: `PREMIUM_TRADER`)
- **Admin Investor**: `admin@geny.com` / `Password123!` (Role: `ADMIN`)

---

## 4. Health, Readiness & Metrics Endpoints

Built-in Kubernetes/PaaS probes in `routes/health.js`:

| Probe Route | Target | Purpose |
|---|---|---|
| `GET /healthz` | Liveness Probe | Verifies the HTTP event loop is active and responsive (returns 200). |
| `GET /readyz` | Readiness Probe | Checks database connectivity and market data provider status. |
| `GET /metrics` | Prometheus Metrics | Exposes process uptime, memory RSS, heap usage, and event loop lag. |

---

## 5. Cloud Platform Deployment (e.g. Render, Railway)

### 5.1 Deployment Steps
1. **Repository Link**: Connect the GitHub repository `origin/priyanka` to your PaaS account.
2. **Build Command**:
   ```bash
   npm install
   ```
3. **Start Command**:
   ```bash
   npm start
   ```
4. **Environment Variables**: Populate `JWT_SECRET`, `NODE_ENV=production`, and `PORT=3001`.
5. **Health Check Path**: Set `/healthz`.

### 5.2 Static Frontend Serving
The server serves all frontend assets, styles, and HTML pages directly from `/pages` and `/assets`:
- Root redirect: `GET /` $\to$ `pages/login.html`
- Clean route aliases: `/market`, `/simulator`, `/dashboard`, `/portfolio`, `/learning`, `/ai-assistant`, `/research`.
- Static configuration is also provided in `serve.json` for edge static hosting.

---

## 6. Operational Troubleshooting & Resilience

### 6.1 EADDRINUSE Port Conflict
If port 3001 is already held by a running instance, `server.js` detects the condition gracefully:
```javascript
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} is already in use by a running GenY server instance.`);
        console.log(`Open the running app directly at: http://localhost:${PORT}/`);
        process.exit(0);
    }
});
```

### 6.2 Offline / Fallback Data Modes
- **MongoDB Unavailable**: Automatically switches to in-memory document service without crashing.
- **External Market API Down**: Automatically switches to local synthetic tick generator and historical candle cache.
- **Redis Offline**: Falls back to in-memory Cache-Aside store with TTL eviction.
