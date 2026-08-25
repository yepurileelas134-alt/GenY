# GenY 5% Risk Engine Specification

The **5% Risk Engine** is the core position-sizing risk rule enforced across all BUY orders on the GenY terminal.

---

## 📐 Rule Definition

For any incoming `BUY` order of quantity $Q$ and market price $P$:

$$\text{Order Value} = Q \times P$$

$$\text{Total Portfolio Valuation} = \text{Cash Balance} + \sum (\text{Holdings Qty} \times \text{Current Market Price})$$

$$\text{5\% Limit Cap} = 0.05 \times \text{Total Portfolio Valuation}$$

### Enforcement Condition:
$$\text{Order Value} \le \text{5\% Limit Cap}$$

If $\text{Order Value} > \text{5\% Limit Cap}$, the order is **rejected** with HTTP `400 Bad Request` (`RISK_ENGINE_REJECTED`).
