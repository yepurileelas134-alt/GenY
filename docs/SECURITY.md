# GenY — Cybersecurity & Application Security Architecture
## Defense-in-Depth, Authentication, Authorization, Input Sanitization & Threat Mitigations

---

## 1. Defense-in-Depth Architecture

GenY enforces a **Defense-in-Depth** model where security checks are layered sequentially before any business or database logic can execute:

```mermaid
graph LR
    Req[Incoming Client Request] --> RateLimiter[1. Sliding-Window Rate Limiter]
    RateLimiter --> Sanitizer[2. Input Sanitization: XSS & NoSQL]
    Sanitizer --> JWT[3. JWT Authentication Verification]
    JWT --> RBAC[4. Role-Based Access Control]
    RBAC --> Validator[5. Request Body Validation]
    Validator --> BusinessLogic[6. Mutex & Business Execution]
```

---

## 2. Password Hashing & Storage

- **Algorithm**: `bcrypt` (via `bcryptjs`).
- **Work Factor / Salt Rounds**: `10` rounds (delivering standard resistance against GPU brute-force attacks).
- **Implementation**:
  ```javascript
  // Hash on registration
  const hashedPassword = await bcrypt.hash(password, 10);
  
  // Verify on login
  const isValid = await bcrypt.compare(password, user.password);
  ```
- **Guarantees**:
  - Plaintext passwords are never stored in memory maps, databases, or logs.
  - Rainbow table attacks are neutralized by unique per-password cryptographic salts.

---

## 3. JWT Authentication & Issuance

- **Standard**: JSON Web Token (RFC 7519).
- **Signature Algorithm**: HMAC-SHA256 (`HS256`).
- **Secret Management**: Stored in `process.env.JWT_SECRET` loaded via `dotenv`. Never committed to source control.
- **Expiration Policy**: `24h` token lifespan.
- **Payload Contents**:
  ```json
  {
    "userId": "usr_demo_101",
    "email": "yepuri.leela.s.134@kalvium.community",
    "name": "Yepuri Leela S 134",
    "role": "PREMIUM_TRADER",
    "iat": 1718000000,
    "exp": 1718086400
  }
  ```
- **Verification Middleware (`verifyToken`)**:
  - Extracts token from `Authorization: Bearer <token>` or HTTP cookie.
  - Decodes and cryptographically verifies the token using `JWT_SECRET`.
  - Rejects missing tokens with `401 Unauthorized` (`UNAUTHORIZED`).
  - Rejects tampered or expired tokens with `401 Unauthorized` (`INVALID_TOKEN`).

---

## 4. Role-Based Access Control (RBAC)

The application enforces strict separation between user roles:
1. `USER`: Standard paper trader with basic portfolio and market access.
2. `PREMIUM_TRADER`: Access to advanced screener filters and extended AI quota.
3. `ADMIN`: Full administrative visibility over system metrics, connected WebSockets, order counts, and user registries.

**Implementation (`requireRole`)**:
```javascript
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                error: { code: 'FORBIDDEN', message: 'Forbidden: Insufficient privileges.' }
            });
        }
        next();
    };
};

// Guarding sensitive admin route
app.get('/api/v1/admin/analytics', verifyToken, requireRole('ADMIN'), handler);
```
*Tested in `tests/api.test.js` to ensure non-admin users receive HTTP 403.*

---

## 5. Input Sanitization & Injection Defenses

### 5.1 Cross-Site Scripting (XSS) Sanitization
Malicious `<script>` tags and HTML bracket injections are stripped recursively from `req.body`, `req.query`, and `req.params`:
```javascript
val.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').replace(/[<>]/g, '');
```

### 5.2 NoSQL Injection Defense
Attackers attempting to pass MongoDB query operators (e.g., `{ "email": { "$gt": "" }, "password": { "$ne": null } }`) are blocked:
```javascript
for (const key of Object.keys(val)) {
    if (key.startsWith('$')) {
        delete val[key]; // Strip all NoSQL operator keys
    }
}
```

---

## 6. Sliding-Window Rate Limiting

- **Algorithm**: Sliding-window memory log tracking request timestamps per client IP.
- **Window Size**: 15 minutes (`900,000 ms`).
- **Maximum Requests**: 1,000 requests per IP per window.
- **Headers Exposed**:
  - `X-RateLimit-Limit`: Maximum requests permitted.
  - `X-RateLimit-Remaining`: Remaining request quota.
- **Breach Behavior**: Responds with **HTTP 429 Too Many Requests** (`TOO_MANY_REQUESTS`).

---

## 7. Secure File Upload Handling

The profile avatar upload endpoint (`POST /api/v1/user/avatar`) enforces multi-layered checks:
1. **MIME Type Validation**: `fileData` must begin with `data:image/` (e.g. `data:image/png;base64,...`). Executable scripts or PHP/HTML files disguised as images are rejected with HTTP 400 (`INVALID_FILE_TYPE`).
2. **Size Ceiling**: Maximum file size is strictly capped at **2MB** (`2 * 1024 * 1024` bytes). Oversized payloads return HTTP 400 (`FILE_TOO_LARGE`).
3. **No Direct Server Execution**: Avatars are stored as sanitized Base64 strings, avoiding arbitrary code execution vulnerabilities.

---

## 8. Payment Gateway Security

- **Webhook Verification**: Payments are confirmed using HMAC-SHA256 signatures:
  $$\text{Signature} = \text{HMAC-SHA256}(\text{orderId} \mid \text{paymentId}, \text{webhookSecret})$$
- **State Integrity**: A payment is only marked `PAID` if the computed signature matches the incoming payload, preventing fraudulent transaction spoofing.

---

## 9. Concurrency Protection (Trade Mutex)

To prevent race-condition exploits (e.g., spending ₹100,000 twice concurrently), `services/tradeMutex.js` serializes all trade executions on a **per-user** queue:
```javascript
tradeMutex.runExclusive(userId, async () => {
    // Check balance, calculate 5% risk, update balance, write order
});
```
*Verified in `tests/riskEngine.test.js` where concurrent tasks are proven to execute in strict serial order.*
