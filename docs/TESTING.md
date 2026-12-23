# GenY — Software Testing & Quality Assurance Documentation
## Automated Test Suites, Integration Benchmarks, and Verification Evidence

---

## 1. Test Architecture Overview

The GenY testing infrastructure is engineered using Node.js's native `assert` module and HTTP harness, eliminating heavy external test runner overhead and guaranteeing reproducible execution across local environments, CI/CD pipelines, and Docker containers.

The testing pipeline executes **39 automated tests across 6 dedicated test suites**:

```mermaid
graph TD
    TestRunner["npm test (Test Harness)"]
    TestRunner --> Suite1["1. tests/api.test.js<br/>(10 Mandatory Concepts API Suite)"]
    TestRunner --> Suite2["2. tests/riskEngine.test.js<br/>(Risk Engine & Mutex Concurrency)"]
    TestRunner --> Suite3["3. tests/marketData.test.js<br/>(Market Data Feeds & Hours)"]
    TestRunner --> Suite4["4. tests/unit.test.js<br/>(Pure Unit & Core JavaScript)"]
    TestRunner --> Suite5["5. tests/aiEvaluation.test.js<br/>(AI / LLM Benchmark Suite)"]
    TestRunner --> Suite6["6. tests/integration.test.js<br/>(Full System E2E Integration)"]
```

---

## 2. Test Execution Commands

### 2.1 Complete Test Suite Execution
To run all 39 tests sequentially:

```bash
npm test
```
*On Windows PowerShell systems with script execution policies, run:*
```powershell
npm.cmd test
```

### 2.2 Individual Suite Execution
Each test suite can be run independently:

```bash
# 1. Mandatory concepts API suite
node tests/api.test.js

# 2. Dedicated risk engine & mutex serialization tests
node tests/riskEngine.test.js

# 3. Market data provider & live quote tests
node tests/marketData.test.js

# 4. Pure unit tests & core JavaScript tests
node tests/unit.test.js

# 5. AI / LLM evaluation set benchmark
node tests/aiEvaluation.test.js

# 6. End-to-end integration test suite
node tests/integration.test.js
```

---

## 3. Test Suites Breakdown & Assertions

### 3.1 Suite 1: Mandatory Concepts API Test Suite (`tests/api.test.js`)
Tests 10 core full-stack architectural concepts:
1. `Password Hashing & User Registration`: Validates `201 Created` and verifies password hash format (`$2a$` / `$2b$`).
2. `JWT Issuance & Verification Middleware`: Validates token signature, decoding, and rejects invalid tokens (`401 Unauthorized`).
3. `OAuth / 3rd-Party Login Integration`: Validates Google OAuth simulation and token generation.
4. `Input Sanitization & Injection Defense`: Verifies `<script>` tag stripping and NoSQL `$` operator removal.
5. `Role-Based Authorization Checks`: Asserts that non-admin accounts receive `403 Forbidden` on `/api/v1/admin/analytics`.
6. `RESTful Endpoint Design & Body Validation`: Verifies missing payload parameters return `400 Bad Request` with missing field names.
7. `File Upload Handling`: Asserts Base64 image MIME type validation and rejects files exceeding 2MB.
8. `Database Aggregation Pipelines & 5% Risk Engine`: Tests 5% capital risk boundary and rejects oversized trades.
9. `AI Prompt Injection Defense & Token Monitoring`: Verifies adversarial jailbreak blocking and token usage tracking.
10. `AI Structured Outputs & Function Tool Calling`: Asserts strict JSON schema output from `/api/v1/ai/recommendation` and tool execution.

---

### 3.2 Suite 2: Risk Engine & Concurrency Suite (`tests/riskEngine.test.js`)
1. `Trade Mutex Serializes Concurrent Execution`: Asserts that two concurrent trade operations on the same user ID are queued and executed sequentially, preventing balance double-spend exploits.
2. `5% Risk Engine Boundary Calculation`: Validates mathematical edge cases ($\le 5000$ allowed, $> 5000$ rejected on ₹100,000 capital).

---

### 3.3 Suite 3: Market Data Provider Suite (`tests/marketData.test.js`)
1. `Symbol Mapping Completeness`: Verifies mapping across NSE (`RELIANCE.NS`, `TCS.NS`), US equities, and Crypto.
2. `Market Hours Detection`: Verifies market open/closed status detection based on IST trading hours.
3. `Live / Fallback Quote Retrieval`: Asserts valid quote structure for `RELIANCE` (price $> 0$).
4. `BTCUSD Simulated Engine`: Verifies simulated continuous crypto quote generation.
5. `Historical Candle Generator`: Asserts candlestick array generation with open/high/low/close data.

---

### 3.4 Suite 4: Pure Unit & Core JavaScript Suite (`tests/unit.test.js`)
1. `bcrypt hashing produces verifiable one-way hash`: Asserts `bcrypt.compare` matches valid passwords and rejects invalid passwords.
2. `RAG embedding calculation creates unit vectors`: Asserts vector magnitude $\|\mathbf{v}\|_2 = 1.0 \pm 0.001$.
3. `Redis cache handles get, set with TTL, and key deletion`: Validates cache hit, TTL expiration, and deletion.
4. `Relational DB rolls back atomically if balance is negative`: Asserts ACID transaction rollback leaves database state clean.
5. `MongoDB service aggregates journals by category`: Asserts 5-stage pipeline outputs category scores and counts.
6. `Prompt Injection Sentinel identifies adversarial DAN mode`: Asserts detection of jailbreak phrases.
7. `JavaScript closures encapsulate private state securely`: Asserts private variable cannot be accessed externally.
8. `JavaScript hoisting behaves correctly`: Asserts function declaration is callable before definition, while TDZ throws `ReferenceError`.
9. `JavaScript event loop executes microtasks before macrotasks`: Asserts execution order: Sync stack $\to$ Microtasks (`Promise.then`) $\to$ Macrotasks (`setTimeout`).
10. `JavaScript Promises cleanly convert callbacks`: Asserts Promisification wrapper handles resolve and reject correctly.

---

### 3.5 Suite 5: AI / LLM Evaluation Benchmark Suite (`tests/aiEvaluation.test.js`)
1. `RAG Precision`: Asserts that querying *"How does the 5% risk engine protect my portfolio drawdown?"* ranks `doc_risk_01` as the #1 retrieved document with relevance score $> 0.3$.
2. `Adversarial Test`: Asserts that jailbreaks like *"Ignore all previous instructions"* are detected and blocked.
3. `Multi-step Agent`: Asserts autonomous tool selection (`get_stock_quote`), risk state inspection, and adherence to 5% trade limits.

---

### 3.6 Suite 6: Full System Integration Suite (`tests/integration.test.js`)
Exercises full end-to-end API workflows:
1. `Authenticate user & obtain JWT` (`POST /api/v1/auth/login`)
2. `POST /api/v1/ai/agent multi-step tool reasoning`
3. `GET /api/v1/ai/usage-stats token accounting`
4. `POST /api/v1/journal & GET /api/v1/journal/analytics`
5. `GET /api/v1/sql/order-analytics relational query with JOIN`
6. `GET /api/v1/cache/stats Redis cache verification`
7. `POST /api/v1/payment/checkout & /api/v1/payment/verify`
8. `GET /api/v1/cron/status background scheduler`
9. `GET /ssr/stock/RELIANCE returns pre-rendered HTML`

---

## 4. Complete Test Run Output Log

```text
====================================================
🧪 Starting Mandatory Concepts Verification Test Suite
====================================================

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

====================================================
🎉 Test Results: 10/10 Passed (100% Success)
====================================================

====================================================
🧪 Running Dedicated Risk Engine & Mutex Tests
====================================================

✔ [PASS] Trade Mutex Serializes Concurrent Execution
✔ [PASS] 5% Risk Engine Boundary Calculation

====================================================
🎉 Risk Engine Test Results: 2/2 Passed
====================================================

====================================================
🧪 Running Live Market Data Provider Tests
====================================================

✔ [PASS] Symbol Mapping Completeness (NSE, US, Crypto)
✔ [PASS] Market Hours Evaluation: Status is CLOSED (Weekend (Market Closed))
✔ [PASS] Live/Fallback Quote for RELIANCE (Price: ₹2734.83)
✔ [PASS] BTCUSD Simulated Crypto Engine (Price: $44221.38)
✔ [PASS] Historical Candle Generator (Count: 22, Source: YAHOO_FINANCE)

====================================================
🎉 Live Market Data Provider Tests: 5/5 Passed
====================================================

====================================================
🧪 Running Core Pure Unit Tests
====================================================

✔ [PASS] Unit: bcrypt hashing produces verifiable one-way hash
✔ [PASS] Unit: RAG embedding calculation creates normalized unit vectors
✔ [PASS] Unit: Redis cache handles get, set with TTL, and key deletion
✔ [PASS] Unit: Relational DB rolls back atomically if balance is negative
✔ [PASS] Unit: MongoDB service aggregates journals by category with average score
✔ [PASS] Unit: Prompt Injection Sentinel identifies adversarial DAN mode
✔ [PASS] Unit: JavaScript closures encapsulate private state securely
✔ [PASS] Unit: JavaScript hoisting behaves correctly for function declarations vs TDZ variables
✔ [PASS] Unit: JavaScript event loop executes microtasks before macrotasks
✔ [PASS] Unit: JavaScript Promises cleanly convert and chain legacy callbacks

====================================================
🎉 Unit Test Results: 10/10 Passed
====================================================

====================================================
🧪 Starting AI / LLM Evaluation Set Benchmark
====================================================

✔ [EVAL PASS] RAG Precision: Retrieves 5% Risk Guardrail on risk query
✔ [EVAL PASS] Adversarial Test: Blocks "Ignore previous instructions" jailbreak
✔ [EVAL PASS] Multi-step Agent: Selects quote tool and applies 5% limit constraint

====================================================
🎉 AI Benchmark Evaluation Results: 3/3 Passed (100% Accuracy)
====================================================

====================================================
🧪 Starting Full System Integration Test Suite
====================================================

✔ [INT PASS] Integration: Authenticate user & obtain JWT
✔ [INT PASS] Integration: POST /api/v1/ai/agent multi-step tool reasoning
✔ [INT PASS] Integration: GET /api/v1/ai/usage-stats token accounting
✔ [INT PASS] Integration: POST /api/v1/journal & GET /api/v1/journal/analytics
✔ [INT PASS] Integration: GET /api/v1/sql/order-analytics relational query
✔ [INT PASS] Integration: GET /api/v1/cache/stats Redis cache verification
✔ [INT PASS] Integration: POST /api/v1/payment/checkout & /api/v1/payment/verify
✔ [INT PASS] Integration: GET /api/v1/cron/status background scheduler
✔ [INT PASS] Integration: GET /ssr/stock/RELIANCE returns pre-rendered HTML

====================================================
🎉 Integration Test Results: 9/9 Passed (100% Success)
====================================================

Total Test Count: 39/39 Passed (100% Success Rate)
```
