# GenY Live Market Data Subsystem Documentation

## 1. Overview
The GenY market data subsystem provides real-time pricing feeds for Indian equities (NSE primary, BSE fallback) and US equities, with an in-memory 55s TTL cache and a fallback to last-known cached prices with a `STALE` status.

---

## 2. Multi-Provider Hierarchy

```
[Upstox Developer API (Live Real-Time)]
                 │ (If missing / token expired / 401)
                 ▼
[Yahoo Finance Engine (v8/finance/chart)]
                 │ (If network timeout / schema error)
                 ▼
[In-Memory STALE Cache (marketStatus: "STALE")]
```

---

## 3. Upstox 24h Token Refresh & Re-Auth Workflow

Upstox developer access tokens expire every 24 hours.

### Automated Detection & Safe Fallback
The `MarketDataProvider.checkUpstoxHealth()` method queries the `/v2/user/profile` endpoint on a 5-minute schedule. If the token returns HTTP 401 or network failure:
1. The engine automatically flags Upstox as inactive.
2. The engine falls back to Yahoo Finance immediately without throwing errors to quote consumers.

### Manual Re-Auth Workflow
1. Navigate to the Upstox Developer Console: `https://developer.upstox.com/`
2. Generate a new daily Auth Code using your Client ID and Redirect URI.
3. Exchange the Auth Code for a fresh Access Token:
   ```bash
   curl -X POST https://api.upstox.com/v2/login/authorization/token \
     -H 'Content-Type: application/x-www-form-urlencoded' \
     -d 'code=YOUR_AUTH_CODE&client_id=YOUR_CLIENT_ID&client_secret=YOUR_CLIENT_SECRET&redirect_uri=YOUR_REDIRECT_URI&grant_type=authorization_code'
   ```
4. Update `UPSTOX_ACCESS_TOKEN=<NEW_TOKEN>` in your `.env` file.

---

## 4. Yahoo Finance Schema Validation
To protect against silent schema changes on unofficial endpoints, responses are validated against:
- `chart.result` array existence and non-empty status.
- `result.meta.regularMarketPrice` must be a valid number greater than 0.
- Calculation of change and change percent against `chartPreviousClose` / `previousClose`.

---

## 5. Market Hours Evaluation (IST)
- **Schedule**: Monday to Friday, 09:15 to 15:30 IST.
- **Holidays**: Evaluated against the official NSE holiday calendar.
- **Off-Market Behavior**: When closed, WebSocket broadcasts mark `marketStatus: "CLOSED"`, and REST endpoints return the last real closing price with `"marketStatus": "CLOSED"`.
