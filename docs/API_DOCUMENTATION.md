# GenY — RESTful API Documentation & Endpoint Reference
## Technical Specification, Request/Response Payloads, and Validation Rules

---

## 1. Authentication & Security Headers

All protected endpoints require a valid JWT token passed in the `Authorization` header:

```http
Authorization: Bearer <JWT_TOKEN>
```

Responses adhere to uniform JSON structures:
- **Success**: `{ "success": true, "data": { ... } }`
- **Failure**: `{ "success": false, "error": { "code": "ERROR_CODE", "message": "Human readable description" } }`

---

## 2. Authentication Endpoints

### 2.1 User Registration
- **Route**: `POST /api/v1/auth/register`
- **Auth**: None (Public)
- **Validation**: Requires `email`, `name`, `password` (min 8 chars)
- **Status Codes**: `201 Created`, `400 Bad Request`

**Request Body**:
```json
{
  "email": "trader@geny.com",
  "name": "Alex Mercer",
  "password": "SecurePassword123!"
}
```

**Response (`201 Created`)**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_1718000000000",
      "email": "trader@geny.com",
      "name": "Alex Mercer",
      "role": "USER"
    }
  }
}
```

---

### 2.2 User Login
- **Route**: `POST /api/v1/auth/login`
- **Auth**: None (Public)
- **Validation**: Requires `email`, `password`
- **Status Codes**: `200 OK`, `400 Bad Request`, `401 Unauthorized`

**Request Body**:
```json
{
  "email": "yepuri.leela.s.134@kalvium.community",
  "password": "Password123!"
}
```

**Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "usr_demo_101",
      "email": "yepuri.leela.s.134@kalvium.community",
      "name": "Yepuri Leela S 134",
      "role": "PREMIUM_TRADER"
    }
  }
}
```

---

### 2.3 Google OAuth Simulation
- **Route**: `POST /api/v1/auth/google`
- **Auth**: None (Public)
- **Validation**: Requires `email`, `name`
- **Status Codes**: `200 OK`, `400 Bad Request`

**Request Body**:
```json
{
  "email": "alex.oauth@gmail.com",
  "name": "Alex Mercer"
}
```

---

### 2.4 Current User Profile
- **Route**: `GET /api/v1/auth/me`
- **Auth**: `Bearer <token>`
- **Status Codes**: `200 OK`, `401 Unauthorized`

---

## 3. Market Data Endpoints

### 3.1 Market Status
- **Route**: `GET /api/v1/market/status`
- **Auth**: Public
- **Status Codes**: `200 OK`

**Response (`200 OK`)**:
```json
{
  "success": true,
  "dataMode": "REAL_MARKET_DATA",
  "market": "NSE / GLOBAL",
  "status": "OPEN",
  "statusBadge": "LIVE",
  "reason": "Trading Session Active",
  "currency": "INR",
  "timezone": "Asia/Kolkata",
  "lastUpdated": "2026-10-18T11:50:00.000Z"
}
```

---

### 3.2 Live Quotes (Redis Cache-Aside)
- **Route**: `GET /api/v1/market/quotes`
- **Auth**: Public
- **Caching**: 30-second TTL in Redis
- **Status Codes**: `200 OK`, `500 Server Error`

---

### 3.3 Single Stock Quote
- **Route**: `GET /api/v1/market/quote/:symbol`
- **Auth**: Public
- **Status Codes**: `200 OK`, `404 Not Found`

**Example cURL**:
```bash
curl http://localhost:3001/api/v1/market/quote/RELIANCE
```

---

### 3.4 Historical Candlesticks
- **Route**: `GET /api/v1/market/candles/:symbol?range=1mo&interval=1d`
- **Auth**: Public
- **Status Codes**: `200 OK`, `500 Server Error`

---

## 4. Portfolio & Trading Operations

### 4.1 Get Portfolio & Risk Analytics
- **Route**: `GET /api/v1/portfolio`
- **Auth**: `Bearer <token>`
- **Status Codes**: `200 OK`, `401 Unauthorized`

**Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "cashBalance": 100000.0,
    "holdings": {
      "RELIANCE": { "quantity": 10, "averageBuyPrice": 2700.0 }
    },
    "analytics": {
      "cashBalance": 100000.0,
      "totalInvested": 27000.0,
      "currentHoldingsValue": 27348.0,
      "totalPortfolioValue": 127348.0,
      "netProfitLoss": 348.0,
      "returnPercentage": 1.28,
      "diversificationScore": 85,
      "totalHoldingsCount": 1,
      "winRate": 100,
      "fivePercentLimitCap": 6367.4
    }
  }
}
```

---

### 4.2 Execute Trade (Mutex + 5% Risk Engine + ACID Relational Transaction)
- **Route**: `POST /api/v1/trades`
- **Auth**: `Bearer <token>`
- **Validation**: Requires `symbol`, `type` (`BUY` or `SELL`), `quantity` (>0)
- **Status Codes**: `200 OK`, `400 Bad Request` (`RISK_ENGINE_REJECTED`, `INSUFFICIENT_FUNDS`), `401 Unauthorized`, `404 Not Found`

**Request Body**:
```json
{
  "symbol": "RELIANCE",
  "type": "BUY",
  "quantity": 2
}
```

**Risk Engine Rejection Example (`400 Bad Request`)**:
```json
{
  "success": false,
  "error": {
    "code": "RISK_ENGINE_REJECTED",
    "message": "Order rejected by 5% Risk Engine! Trade value (₹13674.00) exceeds 5% portfolio cap (₹6367.40)."
  }
}
```

---

### 4.3 Watchlist Management (CRUD)
- `GET /api/v1/watchlist`: Retrieve user's watchlist symbols with live quotes.
- `POST /api/v1/watchlist`: Add stock to watchlist (`{ "symbol": "AAPL" }`).
- `DELETE /api/v1/watchlist/:symbol`: Remove stock from watchlist.

---

### 4.4 File Upload: Avatar Image
- **Route**: `POST /api/v1/user/avatar`
- **Auth**: `Bearer <token>`
- **Validation**: `fileData` must start with `data:image/` and be `<= 2MB`
- **Status Codes**: `200 OK`, `400 Bad Request` (`INVALID_FILE_TYPE`, `FILE_TOO_LARGE`)

---

## 5. AI & LLM Engineering Endpoints

### 5.1 Autonomous Multi-Step Agent
- **Route**: `POST /api/v1/ai/agent`
- **Auth**: `Bearer <token>`
- **Validation**: Requires `prompt`
- **Status Codes**: `200 OK`, `400 Bad Request` (`PROMPT_INJECTION_DETECTED`), `500 Server Error`

**Request Body**:
```json
{
  "prompt": "Evaluate RELIANCE momentum and verify if I can buy 5 shares under 5% risk."
}
```

**Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "query": "Evaluate RELIANCE momentum...",
    "agentConfidence": 0.94,
    "decision": "BUY",
    "stockAnalysis": {
      "symbol": "RELIANCE",
      "price": 2734.8,
      "change": 1.2,
      "pe": 28.4,
      "sector": "Energy"
    },
    "riskSummary": {
      "portfolioValue": 127348.0,
      "maxAllowedTradeSize": 6367.4,
      "hhiDiversificationScore": 85
    },
    "ragGrounding": "5% Single-Trade Risk Guardrail",
    "agentSteps": [
      { "step": 1, "phase": "PERCEPTION", "thought": "Analyzing intent..." },
      { "step": 2, "phase": "RAG_RETRIEVAL", "thought": "Retrieved curriculum..." },
      { "step": 3, "phase": "TOOL_CALL", "tool": "get_stock_quote" }
    ]
  },
  "tokenUsage": {
    "promptTokens": 18,
    "completionTokens": 95,
    "totalTokens": 113,
    "estimatedCostUsd": 0.000217
  }
}
```

---

### 5.2 AI Chat with RAG & Injection Defense
- **Route**: `POST /api/v1/ai/chat`
- **Auth**: `Bearer <token>`
- **Status Codes**: `200 OK`, `400 Bad Request`

---

### 5.3 Real-Time SSE AI Streaming
- **Route**: `GET /api/v1/ai/stream?prompt=Analyze+risk`
- **Auth**: `Bearer <token>`
- **Headers**: `Content-Type: text/event-stream`
- **Status Codes**: `200 OK` (Streams incremental token events)

---

### 5.4 Structured Output Recommendation
- **Route**: `POST /api/v1/ai/recommendation`
- **Auth**: `Bearer <token>`
- **Status Codes**: `200 OK`, `404 Not Found`

**Response (`200 OK`)**:
```json
{
  "success": true,
  "data": {
    "ticker": "RELIANCE",
    "signal": "BUY",
    "targetPrice": 2953.58,
    "stopLoss": 2598.06,
    "riskRating": "MEDIUM",
    "confidenceScore": 0.89,
    "rationale": "Reliance Industries demonstrates stable revenue momentum with a P/E of 28.4."
  }
}
```

---

### 5.5 Controlled Tool Execution
- **Route**: `POST /api/v1/ai/tool-call`
- **Auth**: `Bearer <token>`
- **Request Body**:
```json
{
  "toolName": "check_5percent_rule",
  "args": {
    "tradeValue": 4500,
    "portfolioValue": 100000
  }
}
```

---

### 5.6 Token Accounting & Daily Quota
- **Route**: `GET /api/v1/ai/usage-stats`
- **Auth**: `Bearer <token>`

---

## 6. Database Analytics & System Endpoints

### 6.1 MongoDB Trade Journal (CRUD)
- `POST /api/v1/journal`: Create a trade reflection journal with emotional state and tags.
- `GET /api/v1/journal`: List user's journal entries.
- `GET /api/v1/journal/analytics`: Execute 5-stage MongoDB aggregation pipeline.

---

### 6.2 SQL Relational Order Analytics
- **Route**: `GET /api/v1/sql/order-analytics?minVolume=5000`
- **Auth**: `Bearer <token>`
- **Executes**: Relational `INNER JOIN`, `GROUP BY`, and `HAVING` across `orders` and `stocks`.

---

### 6.3 Redis Cache Telemetry
- **Route**: `GET /api/v1/cache/stats`
- **Auth**: `Bearer <token>`
- **Returns**: `{ totalEntries, hitRate, hits, misses, sets, deletes }`

---

### 6.4 Sandbox Payment Gateway
- `POST /api/v1/payment/checkout`: Generate sandbox order session.
- `POST /api/v1/payment/verify`: Verify HMAC-SHA256 signature on payment confirmation.

---

### 6.5 Cron Background Jobs Status
- **Route**: `GET /api/v1/cron/status`
- **Auth**: `Bearer <token>`

---

### 6.6 Server-Side Rendering (SSR)
- **Route**: `GET /ssr/stock/:symbol`
- **Auth**: Public
- **Returns**: Pre-rendered, SEO-optimized HTML document.

---

### 6.7 Admin Analytics (RBAC Protected)
- **Route**: `GET /api/v1/admin/analytics`
- **Auth**: `Bearer <token>` (User MUST have role `ADMIN`)
- **Status Codes**: `200 OK`, `403 Forbidden` (if role is not `ADMIN`)
