# GenY Portfolio Aggregation Formulas

Mathematical specification for portfolio analytics calculations:

### 1. Net Profit & Loss (P&L)
$$\text{Unrealized P\&L} = \sum_{i} \left( \text{Qty}_i \times \text{CurrentPrice}_i \right) - \sum_{i} \left( \text{Qty}_i \times \text{AverageBuyPrice}_i \right)$$

$$\text{Return \%} = \left( \frac{\text{Unrealized P\&L}}{\text{Total Invested Capital}} \right) \times 100$$

### 2. Win Rate %
$$\text{Win Rate \%} = \left( \frac{\text{Count of Profitable SELL Trades}}{\text{Total Closed SELL Trades}} \right) \times 100$$

### 3. Diversification Score Index (0–100)
$$\text{Max Sector Weight \%} = \max_{s} \left( \frac{\text{Valuation of Sector } s}{\text{Total Holdings Valuation}} \right) \times 100$$

$$\text{Diversification Score} = \min\left(100, \max\left(10, 100 - (0.7 \times \text{Max Sector Weight}) + (10 \times \text{Distinct Sectors Count})\right)\right)$$
