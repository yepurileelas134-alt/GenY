// GenY Smart 5% Risk Engine & Portfolio Analytics
// Implements mandatory 5% single-trade boundary protection and HHI concentration analysis

const GenYRiskEngine = {
    // 1. Mandatory 5% Single Trade Boundary Validation
    checkTradeRisk(symbol, quantity, price) {
        const livePrices = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getPrices() : {};
        const stats = GenYState.calculateTotalPortfolioValue(livePrices);
        const totalPortfolioValue = stats.totalValue;

        const tradeValue = quantity * price;
        const limitPercent = (GenYState.getSettings().riskLimitPercent || 5) / 100;
        const maxRiskLimit = totalPortfolioValue * limitPercent;
        const riskPercentage = totalPortfolioValue > 0 ? (tradeValue / totalPortfolioValue) * 100 : 100;

        if (tradeValue > maxRiskLimit) {
            const maxAllowedQty = Math.floor(maxRiskLimit / price);
            const excessAmount = tradeValue - maxRiskLimit;
            return {
                allowed: false,
                reason: `Trade value (₹${tradeValue.toLocaleString('en-IN', {minimumFractionDigits: 2})}) allocates ${riskPercentage.toFixed(1)}% of your capital, breaching the mandatory 5% Risk Engine limit (₹${maxRiskLimit.toLocaleString('en-IN', {minimumFractionDigits: 2})}).`,
                tradeValue,
                maxRiskLimit,
                maxAllowedQty,
                riskPercentage,
                excessAmount,
                portfolioValue: totalPortfolioValue,
                lessonRecommendation: {
                    title: "Position Sizing & Capital Preservation",
                    url: "learning.html?lesson=risk-5percent-rule"
                }
            };
        }

        return {
            allowed: true,
            tradeValue,
            maxRiskLimit,
            riskPercentage,
            portfolioValue: totalPortfolioValue,
            remainingLimitAfterTrade: maxRiskLimit - tradeValue
        };
    },

    // 2. Comprehensive Portfolio Risk Assessment
    calculatePortfolioRiskMetrics() {
        const livePrices = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getPrices() : {};
        const holdings = GenYState.getHoldings();
        const stats = GenYState.calculateTotalPortfolioValue(livePrices);
        const totalValue = stats.totalValue;
        const totalHoldingsValue = stats.holdingsValue;

        if (totalHoldingsValue === 0) {
            return {
                diversificationScore: 100,
                concentrationRisk: 'Low (100% Cash Buffer)',
                volatilityScore: 'Low',
                largestPosition: { symbol: 'CASH', percent: 100 },
                sectorAllocation: { 'Cash': 100 },
                hhi: 0,
                fivePercentRuleStatus: 'Optimal Compliance',
                advice: 'Your portfolio is currently 100% liquid cash. Ready to build a disciplined, diversified portfolio using the 5% Risk Rule!'
            };
        }

        const sectorAllocation = {};
        const stockWeights = [];
        let totalVolatilityWeight = 0;
        let largestStock = { symbol: 'None', percent: 0 };

        for (const [symbol, details] of Object.entries(holdings)) {
            if (!details || details.quantity <= 0) continue;
            const quote = (livePrices && livePrices[symbol]) ? livePrices[symbol] : (typeof GenYSimulator !== 'undefined' ? GenYSimulator.getStock(symbol) : null);
            const currentPrice = quote ? quote.price : details.avgBuyPrice;
            const posValue = details.quantity * currentPrice;
            const weight = (posValue / totalValue) * 100;

            const sector = quote ? quote.sector : 'Other';
            sectorAllocation[sector] = (sectorAllocation[sector] || 0) + posValue;

            stockWeights.push(weight);
            totalVolatilityWeight += (weight / 100) * (quote ? (quote.vol || 0.15) : 0.15);

            if (weight > largestStock.percent) {
                largestStock = { symbol, percent: parseFloat(weight.toFixed(1)) };
            }
        }

        // Add cash weight
        const cashWeight = (stats.wallet / totalValue) * 100;
        if (cashWeight > 0.5) {
            sectorAllocation['Cash Balance'] = stats.wallet;
            stockWeights.push(cashWeight);
        }

        // Sector percentages
        const sectorAllocationPercentage = {};
        for (const [sector, value] of Object.entries(sectorAllocation)) {
            sectorAllocationPercentage[sector] = parseFloat(((value / totalValue) * 100).toFixed(1));
        }

        // Herfindahl-Hirschman Index (HHI)
        let hhi = 0;
        stockWeights.forEach(w => {
            hhi += (w * w);
        });

        let concentrationRisk = 'Low (Diversified)';
        let divScore = 100;

        if (hhi > 3500) {
            concentrationRisk = 'High (Over-Concentrated)';
            divScore = Math.max(15, 100 - (hhi / 80));
        } else if (hhi > 1800) {
            concentrationRisk = 'Moderate (Balanced)';
            divScore = Math.max(40, 100 - (hhi / 100));
        } else {
            concentrationRisk = 'Low (Well Diversified)';
            divScore = Math.min(100, Math.max(70, 100 - (hhi / 150)));
        }

        let volatilityScore = 'Low';
        if (totalVolatilityWeight > 0.25) volatilityScore = 'High';
        else if (totalVolatilityWeight > 0.14) volatilityScore = 'Moderate';

        let advice = 'Your portfolio asset distribution is well balanced across sectors.';
        const maxSector = Object.entries(sectorAllocationPercentage).filter(e => e[0] !== 'Cash Balance').sort((a,b) => b[1]-a[1])[0];

        if (maxSector && maxSector[1] > 35) {
            advice = `High exposure (${maxSector[1]}%) in ${maxSector[0]}. Consider balancing into other sectors like Banking or Energy.`;
        } else if (largestStock.percent > 20) {
            advice = `Largest holding ${largestStock.symbol} occupies ${largestStock.percent}% of portfolio. Trim to keep under 15% for optimal risk containment.`;
        }

        return {
            diversificationScore: Math.round(divScore),
            concentrationRisk,
            volatilityScore,
            largestPosition: largestStock,
            sectorAllocation: sectorAllocationPercentage,
            hhi: Math.round(hhi),
            fivePercentRuleStatus: largestStock.percent > 15 ? 'Needs Attention' : 'Protected',
            advice
        };
    }
};
