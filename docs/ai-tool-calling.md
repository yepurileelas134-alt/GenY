# GenY AI Assistant Tool Calling Schemas

Specification of tools available to the Gemini AI Engine:

### 1. `get_stock_quote`
- **Input**: `{ symbol: string }`
- **Output**: `{ symbol, name, sector, price, change, changePercent, high, low, pe, marketCap, currency, description }`

### 2. `calculate_portfolio_risk`
- **Input**: `{ userId: string }`
- **Output**: `{ cashBalance, totalInvested, currentHoldingsValue, totalPortfolioValue, netProfitLoss, returnPercentage, diversificationScore, totalHoldingsCount, sectorAllocation, winRate, fivePercentLimitCap }`

### 3. `check_5percent_rule`
- **Input**: `{ tradeValue: number, portfolioValue: number }`
- **Output**: `{ allowed: boolean, tradeValue: number, maxLimit: number, breachAmount: number }`
