// GenY AI Investment Assistant Simulator

const GenYAI = {
    // Generates intelligent simulated financial responses
    generateResponse(userInput) {
        const query = userInput.toLowerCase().trim();
        const prices = GenYSimulator.getPrices();
        const stats = GenYState.calculateTotalPortfolioValue(prices);
        const limitVal = stats.totalValue * 0.05;

        // Check for specific stock symbols (Stock Analysis Query)
        let matchedStock = null;
        for (const symbol of Object.keys(prices)) {
            if (query.includes(symbol.toLowerCase()) || query.includes(prices[symbol].name.toLowerCase())) {
                matchedStock = prices[symbol];
                break;
            }
        }

        if (matchedStock) {
            const sym = matchedStock.symbol;
            const price = matchedStock.price;
            const change = matchedStock.change;
            const changePrefix = change >= 0 ? '+' : '';
            const sector = matchedStock.sector;
            
            let advice = '';
            if (matchedStock.pe > 40) {
                advice = `With a growth-premium P/E of ${matchedStock.pe}, ${sym} has high growth expectations priced in. High volatility implies substantial price swings.`;
            } else if (matchedStock.pe > 0) {
                advice = `${sym} trades at a moderate valuation P/E of ${matchedStock.pe}, making it a stable long-term play in the ${sector} sector.`;
            } else {
                advice = `${sym} is a cryptocurrency asset. Highly speculative, exhibits extreme volume spikes. Trade with strong risk boundaries.`;
            }

            // Generate an inline SVG Sparkline chart of the stock history!
            const history = matchedStock.history || [price];
            const minPrice = Math.min(...history);
            const maxPrice = Math.max(...history);
            const range = (maxPrice - minPrice) || 1;
            
            let svgPoints = '';
            history.forEach((p, idx) => {
                const x = (idx / Math.max(1, history.length - 1)) * 140 + 5;
                const y = 35 - ((p - minPrice) / range) * 30;
                if (idx === 0) svgPoints += `M ${x} ${y}`;
                else svgPoints += ` L ${x} ${y}`;
            });

            const sparklineSvg = `
            <svg width="150" height="40" style="vertical-align: middle; margin-left: 12px; background: rgba(15, 23, 42, 0.15); border: 1px solid var(--card-border); border-radius: 6px; padding: 4px;">
                <path d="${svgPoints}" fill="none" stroke="${change >= 0 ? '#10b981' : '#ef4444'}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            `;

            return `
                <strong>📊 Live Market Insight: ${sym} (${matchedStock.name})</strong><br><br>
                <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.02); border: 1px solid var(--card-border); padding: 12px; border-radius: 10px; margin-bottom: 12px;">
                    <div>
                        <span style="font-size: 18px; font-weight: 800; color: var(--color-accent);">₹${price.toFixed(2)}</span>
                        <span class="${change >= 0 ? 'txt-up' : 'txt-down'}" style="font-weight: 700; margin-left: 8px;">${changePrefix}${change.toFixed(2)}%</span>
                    </div>
                    ${sparklineSvg}
                </div>
                • <strong>Sector:</strong> ${sector}<br>
                • <strong>Valuation (P/E):</strong> ${matchedStock.pe || 'N/A'}<br>
                • <strong>Analyst Summary:</strong> ${advice}<br><br>
                <em>💡 5% Rule Cap: Your single trade BUY limit for this stock is ₹${limitVal.toLocaleString('en-IN', {maximumFractionDigits: 2})}.</em>
            `;
        }

        // Concept Query
        if (query.includes('5%') || query.includes('risk engine') || query.includes('five percent')) {
            return `
                <strong>⚡ The 5% Risk Engine Rule</strong><br><br>
                To prevent catastrophic drawdowns on a single investment, GenY enforces the <strong>5% Rule</strong> on all BUY trades.
                <br><br>
                <strong>The Calculation:</strong><br>
                <code>Trade Value (Qty × Price) &le; 5% of Total Portfolio Value (Cash + Holdings)</code>
                <br><br>
                If your order size exceeds this ₹${limitVal.toLocaleString('en-IN', {maximumFractionDigits: 2})} limit, the order is blocked. This ensures no single trade can over-expose your total capital assets.
            `;
        }

        if (query.includes('p/e') || query.includes('pe ratio') || query.includes('price to earnings')) {
            return `
                <strong>🔍 What is the P/E (Price-to-Earnings) Ratio?</strong><br><br>
                The Price-to-Earnings ratio measures a company's share price relative to its per-share earnings (EPS).
                <br><br>
                • <strong>Formula:</strong> <code>P/E = Share Price / Earnings Per Share (EPS)</code><br>
                • <strong>High P/E:</strong> Investors anticipate high future growth (e.g., NVIDIA has a P/E of 65.1).<br>
                • <strong>Low P/E:</strong> Suggests value or slower-paced baseline earnings (e.g., HDFC has a P/E of 18.5).
            `;
        }

        // Portfolio Advice Query (Dynamic based on live holdings)
        if (query.includes('diversif') || query.includes('portfolio advice') || query.includes('suggest') || query.includes('holding') || query.includes('advise')) {
            const holdings = GenYState.getHoldings();
            const holdingsList = Object.keys(holdings).filter(sym => holdings[sym].quantity > 0);
            const riskMetrics = GenYRiskEngine.calculatePortfolioRiskMetrics();

            let diagnosis = '';
            if (holdingsList.length === 0) {
                diagnosis = `Your portfolio is currently <strong>100% Cash Wallet</strong>. You are completely liquid but missing out on market gains. I recommend screening for stable value stocks like <strong>HDFC Bank</strong> or <strong>TCS</strong> to establish a baseline position.`;
            } else if (riskMetrics.diversificationScore < 40) {
                diagnosis = `Your portfolio has a <strong>Low Diversification Score (${riskMetrics.diversificationScore}/100)</strong>. You are highly concentrated in very few sectors. I suggest adding assets in under-exposed sectors (e.g. Energy or financials) to distribute your concentration risk.`;
            } else {
                diagnosis = `Your portfolio looks healthy and diversified with a score of <strong>${riskMetrics.diversificationScore}/100</strong> and <strong>${riskMetrics.concentrationRisk} Concentration risk</strong>. Maintain this balance and keep monitoring sector exposure updates!`;
            }

            return `
                <strong>🤖 Robo-Portfolio Advisor Diagnosis</strong><br><br>
                • <strong>Active Tickers:</strong> ${holdingsList.length > 0 ? holdingsList.join(', ') : 'None'}<br>
                • <strong>Diversification Score:</strong> ${riskMetrics.diversificationScore}/100<br>
                • <strong>Concentration Rating:</strong> ${riskMetrics.concentrationRisk}<br><br>
                <strong>Recommendation:</strong><br>
                ${diagnosis}
            `;
        }

        // Risk level Query (Dynamic)
        if (query.includes('risk level') || query.includes('my risk') || query.includes('portfolio risk') || query.includes('danger')) {
            const riskMetrics = GenYRiskEngine.calculatePortfolioRiskMetrics();
            
            let statusColor = 'var(--color-up)';
            if (riskMetrics.diversificationScore < 40) statusColor = '#f59e0b';
            if (riskMetrics.diversificationScore < 20 || riskMetrics.volatilityScore === 'High') statusColor = 'var(--color-down)';

            return `
                <strong>🛡️ Live Portfolio Risk Assessment</strong><br><br>
                • <strong>Volatility Rating:</strong> <strong style="color: ${riskMetrics.volatilityScore === 'High' ? 'var(--color-down)' : 'var(--text-primary)'};">${riskMetrics.volatilityScore}</strong><br>
                • <strong>Concentration Risk:</strong> <strong>${riskMetrics.concentrationRisk}</strong><br>
                • <strong>Diversification Index:</strong> <strong style="color: ${statusColor};">${riskMetrics.diversificationScore}/100</strong><br>
                • <strong>5% Rule Limit Cap:</strong> ₹${limitVal.toLocaleString('en-IN', {maximumFractionDigits: 2})}<br><br>
                <strong>Risk Analyst Verdict:</strong><br>
                ${riskMetrics.advice}
            `;
        }

        if (query.includes('recommend') || query.includes('buy') || query.includes('robo') || query.includes('advisor')) {
            // Pick a positive trending stock from simulator
            const positives = [];
            for (const [symbol, stock] of Object.entries(prices)) {
                if (stock.change > 0) positives.push(symbol);
            }
            const rec = positives.length > 0 ? positives[Math.floor(Math.random() * positives.length)] : 'RELIANCE';

            return `
                <strong>🤖 Robo-Advisor Recommendation</strong><br><br>
                Based on current price momentum, <strong>${rec}</strong> is exhibiting bullish flags (+${prices[rec].change.toFixed(2)}%).<br>
                <em>Before execution, make sure your purchase value doesn't violate your ₹${limitVal.toLocaleString('en-IN', {maximumFractionDigits: 2})} Risk limit!</em>
            `;
        }

        // Default response
        return `
            <strong>🤖 GenY AI Assistant</strong><br><br>
            Hello! I am your AI Investment Advisor. How can I help you? Try asking me:<br>
            • <em>"Is TCS a good buy?"</em> (Stock analysis + live sparkline charts)<br>
            • <em>"Should I diversify?"</em> (Personalized portfolio diagnostic advice)<br>
            • <em>"What is my risk level?"</em> (Dynamic risk assessment report)<br>
            • <em>"How does the 5% Risk Engine work?"</em> (Core rule details)
        `;
    }
};
