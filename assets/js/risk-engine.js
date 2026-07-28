// GenY Smart Risk Engine & Calculators

const GenYRiskEngine = {
    // 5% Risk Engine validation check
    checkTradeRisk(symbol, quantity, price) {
        const livePrices = GenYSimulator.getPrices();
        const portfolioStats = GenYState.calculateTotalPortfolioValue(livePrices);
        const totalPortfolioValue = portfolioStats.totalValue;

        const tradeValue = quantity * price;
        const limitPercent = 0.05; // 5% Rule
        const maxRiskLimit = totalPortfolioValue * limitPercent;

        const riskPercentage = (tradeValue / totalPortfolioValue) * 100;

        if (tradeValue > maxRiskLimit) {
            const maxAllowedQty = Math.floor(maxRiskLimit / price);
            return {
                allowed: false,
                reason: `This trade risks ${riskPercentage.toFixed(2)}% of your portfolio, exceeding the mandatory 5% Risk Engine limit.`,
                tradeValue,
                maxRiskLimit,
                maxAllowedQty,
                riskPercentage,
                portfolioValue: totalPortfolioValue
            };
        }

        return {
            allowed: true,
            tradeValue,
            maxRiskLimit,
            riskPercentage,
            portfolioValue: totalPortfolioValue
        };
    },

    // Evaluates portfolio state to compute diversification & risk advice
    calculatePortfolioRiskMetrics() {
        const livePrices = GenYSimulator.getPrices();
        const holdings = GenYState.getHoldings();
        const portfolioStats = GenYState.calculateTotalPortfolioValue(livePrices);
        const totalValue = portfolioStats.totalValue;
        
        let totalHoldingsValue = portfolioStats.holdingsValue;
        if (totalHoldingsValue === 0) {
            return {
                diversificationScore: 100, // starting state
                concentrationRisk: 'Low (All Cash)',
                volatilityScore: 'Low',
                sectorAllocation: {},
                advice: 'You are currently holding 100% Cash. Ready to build a diversified portfolio! Remember the 5% rule before placing orders.'
            };
        }

        const sectorAllocation = {};
        const stockWeights = [];
        let totalVolatilityWeight = 0;

        for (const [symbol, details] of Object.entries(holdings)) {
            const priceInfo = livePrices[symbol] || { price: details.avgBuyPrice, sector: 'Unknown', vol: 0.15 };
            const currentVal = details.quantity * priceInfo.price;
            const weight = currentVal / totalValue;

            // Group by sector
            const sector = priceInfo.sector || 'Other';
            sectorAllocation[sector] = (sectorAllocation[sector] || 0) + currentVal;

            stockWeights.push(weight);
            totalVolatilityWeight += weight * (priceInfo.vol || 0.15);
        }

        // Sector Allocation percentage
        const sectorAllocationPercentage = {};
        for (const [sector, value] of Object.entries(sectorAllocation)) {
            sectorAllocationPercentage[sector] = parseFloat(((value / totalValue) * 100).toFixed(1));
        }

        // HHI Index calculation (concentration index)
        // HHI = Sum of squares of asset weights
        let hhi = 0;
        stockWeights.forEach(w => {
            hhi += (w * 100) * (w * 100);
        });

        // HHI value interpretation
        let concentrationRisk = 'Low';
        let divScore = 100;
        if (hhi > 4000) {
            concentrationRisk = 'High (Extremely Concentrated)';
            divScore = Math.max(10, 100 - (hhi / 100));
        } else if (hhi > 2000) {
            concentrationRisk = 'Moderate (Moderately Concentrated)';
            divScore = Math.max(30, 100 - (hhi / 120));
        } else {
            concentrationRisk = 'Low (Well Diversified)';
            divScore = 100 - (hhi / 200);
        }

        // Volatility score interpretation
        let volatilityScore = 'Low';
        if (totalVolatilityWeight > 0.25) {
            volatilityScore = 'High';
        } else if (totalVolatilityWeight > 0.15) {
            volatilityScore = 'Medium';
        }

        // Generate advice based on metrics
        let advice = 'Your portfolio risk profile looks healthy. Keep tracking!';
        const maxSector = Object.entries(sectorAllocationPercentage).sort((a,b) => b[1]-a[1])[0];
        
        if (maxSector && maxSector[1] > 40) {
            advice = `You have high exposure (${maxSector[1]}%) in the ${maxSector[0]} sector. Consider diversifying into other sectors to spread risk.`;
        } else if (concentrationRisk.includes('High')) {
            advice = 'Your capital is heavily concentrated in a few stocks. Try using the 5% Rule for new investments to build a wider basket.';
        } else if (volatilityScore === 'High') {
            advice = 'Your holdings consist of high-volatility assets (e.g. tech growth stocks/crypto). Consider balancing with low-beta financial or energy stocks.';
        }

        return {
            diversificationScore: Math.round(divScore),
            concentrationRisk,
            volatilityScore,
            sectorAllocation: sectorAllocationPercentage,
            advice
        };
    },

    // Computes projected portfolio risk metrics *if* this trade is executed
    calculateProjectedRiskMetrics(symbol, quantity, price, action = 'BUY') {
        const livePrices = GenYSimulator.getPrices();
        const holdings = JSON.parse(JSON.stringify(GenYState.getHoldings()));
        
        // Clone state and apply the hypothetical order
        if (action === 'SELL') {
            if (holdings[symbol]) {
                holdings[symbol].quantity = Math.max(0, holdings[symbol].quantity - quantity);
                if (holdings[symbol].quantity === 0) {
                    delete holdings[symbol];
                }
            }
        } else {
            if (!holdings[symbol]) {
                holdings[symbol] = { symbol, quantity: 0, avgBuyPrice: 0 };
            }
            holdings[symbol].quantity += quantity;
            holdings[symbol].avgBuyPrice = price;
        }

        const wallet = GenYState.getWallet();
        const totalValue = wallet + Object.entries(holdings).reduce((sum, [sym, details]) => {
            const currentPrice = livePrices[sym] ? livePrices[sym].price : details.avgBuyPrice;
            return sum + (details.quantity * currentPrice);
        }, 0);

        if (totalValue === 0) {
            return {
                diversificationScore: 100,
                concentrationRisk: 'Low',
                volatilityScore: 'Low',
                sectorAllocation: {}
            };
        }

        const sectorAllocation = {};
        const stockWeights = [];
        let totalVolatilityWeight = 0;

        for (const [sym, details] of Object.entries(holdings)) {
            const priceInfo = livePrices[sym] || { price: details.avgBuyPrice, sector: 'Unknown', vol: 0.15 };
            const currentVal = details.quantity * priceInfo.price;
            const weight = currentVal / totalValue;

            const sector = priceInfo.sector || 'Other';
            sectorAllocation[sector] = (sectorAllocation[sector] || 0) + currentVal;

            stockWeights.push(weight);
            totalVolatilityWeight += weight * (priceInfo.vol || 0.15);
        }

        const sectorAllocationPercentage = {};
        for (const [sector, value] of Object.entries(sectorAllocation)) {
            sectorAllocationPercentage[sector] = parseFloat(((value / totalValue) * 100).toFixed(1));
        }

        let hhi = 0;
        stockWeights.forEach(w => {
            hhi += (w * 100) * (w * 100);
        });

        let concentrationRisk = 'Low';
        let divScore = 100;
        if (hhi > 4000) {
            concentrationRisk = 'High (Extremely Concentrated)';
            divScore = Math.max(10, 100 - (hhi / 100));
        } else if (hhi > 2000) {
            concentrationRisk = 'Moderate (Moderately Concentrated)';
            divScore = Math.max(30, 100 - (hhi / 120));
        } else {
            concentrationRisk = 'Low (Well Diversified)';
            divScore = 100 - (hhi / 200);
        }

        let volatilityScore = 'Low';
        if (totalVolatilityWeight > 0.25) {
            volatilityScore = 'High';
        } else if (totalVolatilityWeight > 0.15) {
            volatilityScore = 'Medium';
        }

        return {
            diversificationScore: Math.round(divScore),
            concentrationRisk,
            volatilityScore,
            sectorAllocation: sectorAllocationPercentage
        };
    }
};
