// GenY AI Learning Intelligence & Financial Analyst Hub (Clean White & Royal Blue Theme)
// Features: AI Tutor with RAG Lesson Retrieval, AI Stock Analyst, AI Trade Judge, AI News Impact Analyzer & Function Tool Calling

const GenYAI = {
    // 1. RAG Curriculum Knowledge Base
    CURRICULUM_RAG_BASE: [
        {
            topic: "5% Risk Engine Rule",
            keywords: ["5%", "risk", "five percent", "limit", "cap", "position sizing", "drawdown"],
            lessonSlug: "risk-5percent-rule",
            lessonTitle: "The 5% Risk Engine & Position Sizing",
            summary: "Enforces that no single paper trade allocation can exceed 5% of your total portfolio capital (Cash + Holdings Value). Protects against catastrophic single-stock drawdowns."
        },
        {
            topic: "P/E (Price to Earnings) Ratio",
            keywords: ["pe", "p/e", "price to earnings", "valuation", "eps", "cheap", "expensive", "earnings"],
            lessonSlug: "fundamentals-pe-ratio",
            lessonTitle: "P/E Ratio & Equity Valuation",
            summary: "Calculated as Share Price / EPS. High P/E (>40) implies market expects hyper-growth; Low P/E (<20) implies value or mature steady cash flows."
        },
        {
            topic: "RSI (Relative Strength Index)",
            keywords: ["rsi", "relative strength", "momentum", "overbought", "oversold", "divergence"],
            lessonSlug: "technicals-rsi",
            lessonTitle: "RSI Momentum & Divergence Mastery",
            summary: "Momentum oscillator bounded between 0 and 100. RSI > 70 signals overbought conditions; RSI < 30 signals oversold territory."
        },
        {
            topic: "MACD (Moving Average Convergence Divergence)",
            keywords: ["macd", "signal line", "crossover", "histogram", "trend"],
            lessonSlug: "technicals-macd",
            lessonTitle: "MACD Trend Identification & Crossovers",
            summary: "Trend-following momentum indicator showing the relationship between two exponential moving averages (12 EMA and 26 EMA)."
        },
        {
            topic: "Portfolio Diversification & HHI",
            keywords: ["diversif", "allocation", "sector", "concentration", "hhi", "risk level"],
            lessonSlug: "portfolio-diversification",
            lessonTitle: "Portfolio Diversification & Asset Allocation",
            summary: "Spreading capital across at least 3-4 non-correlated industry sectors to eliminate unsystematic company-specific risk."
        },
        {
            topic: "Order Types & Market Execution",
            keywords: ["order", "market order", "limit order", "stop loss", "target price"],
            lessonSlug: "basics-order-types",
            lessonTitle: "Order Types: Market, Limit & Stop-Loss",
            summary: "Market orders execute immediately at best available price; Limit orders only execute at or better than your specified target price."
        },
        {
            topic: "Trading Psychology & FOMO",
            keywords: ["psychology", "fomo", "emotion", "fear", "greed", "discipline", "loss aversion"],
            lessonSlug: "psychology-fomo",
            lessonTitle: "Overcoming FOMO & Emotional Trading",
            summary: "The psychological bias causing traders to buy at peaks due to Fear Of Missing Out. Overcome by adhering to written trade theses and strict invalidation points."
        }
    ],

    // RAG Search Helper
    searchKnowledgeBase(query) {
        const q = query.toLowerCase().trim();
        return this.CURRICULUM_RAG_BASE.filter(item =>
            item.keywords.some(kw => q.includes(kw)) || q.includes(item.topic.toLowerCase())
        );
    },

    // 2. AI Tutor Conversational Engine (RAG-Driven)
    generateTutorResponse(userInput) {
        const query = userInput.toLowerCase().trim();
        const ragMatches = this.searchKnowledgeBase(query);
        const livePrices = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getPrices() : {};
        const stats = GenYState.calculateTotalPortfolioValue(livePrices);

        // Check if query is about a specific stock symbol
        let matchedStock = null;
        for (const [sym, stock] of Object.entries(livePrices)) {
            if (query.includes(sym.toLowerCase()) || query.includes(stock.name.toLowerCase())) {
                matchedStock = stock;
                break;
            }
        }

        if (matchedStock) {
            return this.generateStockAnalystSummary(matchedStock.symbol);
        }

        if (ragMatches.length > 0) {
            const bestMatch = ragMatches[0];
            return `
                <div style="margin-bottom: 8px;">
                    <strong style="color: var(--text-primary); font-size: 13.5px;">🎓 GenY AI Tutor Concept Breakdown: ${bestMatch.topic}</strong>
                </div>
                <div style="background: var(--brand-very-light); border-left: 3px solid var(--brand-primary); padding: 10px 12px; border-radius: var(--radius-sm); margin-bottom: 12px; font-size: 12px; line-height: 1.5; color: var(--text-secondary);">
                    ${bestMatch.summary}
                </div>
                <div style="font-size: 11.5px; color: var(--text-muted); margin-bottom: 12px;">
                    • <strong>Practical Application:</strong> In your paper portfolio, always ensure your trade value stays under <strong>₹${stats.fivePercentLimit.toLocaleString('en-IN', {maximumFractionDigits: 2})}</strong> to maintain safe capital allocation boundaries.
                </div>
                <div style="margin-top: 10px; padding: 8px 12px; background: var(--bg-surface); border: 1px solid var(--border-primary); border-radius: var(--radius-md); display: flex; align-items: center; justify-content: space-between;">
                    <span style="font-size: 11.5px; font-weight: 600; color: var(--text-primary);"><i class="fa-solid fa-graduation-cap" style="color:var(--brand-soft); margin-right:6px;"></i>Recommended Curriculum Lesson:</span>
                    <a href="learning.html?lesson=${bestMatch.lessonSlug}" class="btn-primary" style="font-size: 11px; padding: 4px 10px;">Open Lesson →</a>
                </div>
            `;
        }

        // Generic intelligent fallback response
        return `
            <div style="margin-bottom: 8px;">
                <strong style="color: var(--text-primary); font-size: 13.5px;">🤖 GenY AI Educational Assistant</strong>
            </div>
            <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 10px;">
                I can help you master fundamental analysis, technical chart patterns, and portfolio risk management! Try asking me:
            </p>
            <div style="display: flex; flex-direction: column; gap: 6px;">
                <div style="padding: 6px 10px; background: var(--bg-surface); border: 1px solid var(--border-primary); border-radius: var(--radius-sm); font-size: 11.5px; color: var(--brand-soft); cursor: pointer;" onclick="document.getElementById('ai-chat-input').value='What is the 5% Risk Engine rule?';">
                    • <em>"What is the 5% Risk Engine rule and how does it protect capital?"</em>
                </div>
                <div style="padding: 6px 10px; background: var(--bg-surface); border: 1px solid var(--border-primary); border-radius: var(--radius-sm); font-size: 11.5px; color: var(--brand-soft); cursor: pointer;" onclick="document.getElementById('ai-chat-input').value='Explain RSI simply';">
                    • <em>"Explain RSI indicator simply with overbought/oversold levels."</em>
                </div>
                <div style="padding: 6px 10px; background: var(--bg-surface); border: 1px solid var(--border-primary); border-radius: var(--radius-sm); font-size: 11.5px; color: var(--brand-soft); cursor: pointer;" onclick="document.getElementById('ai-chat-input').value='Analyze TCS stock fundamentals';">
                    • <em>"Analyze TCS stock fundamentals, P/E ratio and growth metrics."</em>
                </div>
            </div>
            <div style="margin-top: 12px; font-size: 10px; color: var(--text-muted);">
                ⚠️ Educational simulation only. GenY does not provide financial or real-money brokerage advice.
            </div>
        `;
    },

    // 3. AI Stock Analyst Structured Output
    generateStockAnalystSummary(symbol) {
        const stock = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getStock(symbol) : null;
        if (!stock) return `<p style="color:var(--color-loss);">Symbol '${symbol}' not found in catalog.</p>`;

        const currencySymbol = stock.currency === 'USD' ? '$' : '₹';
        const valuationTag = stock.pe > 40 ? 'High Growth Premium' : (stock.pe > 0 ? 'Moderate Fair Value' : 'Crypto Asset');
        const rsiStatus = stock.rsi > 70 ? 'Overbought (>70)' : (stock.rsi < 30 ? 'Oversold (<30)' : 'Neutral Dynamic (30-70)');

        return `
            <div style="padding: 8px 0;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 8px;">
                    <div>
                        <span style="font-size: 15px; font-weight: 800; color: var(--text-primary);">${stock.symbol}</span>
                        <span style="font-size: 11.5px; color: var(--text-muted); margin-left: 6px;">(${stock.name})</span>
                    </div>
                    <div>
                        <span style="font-size: 15px; font-weight: 800; font-family: var(--font-mono); color: var(--text-primary);">${currencySymbol}${stock.price.toFixed(2)}</span>
                        <span style="font-size: 11.5px; font-weight: 700; color: ${stock.change >= 0 ? 'var(--color-profit)' : 'var(--color-loss)'}; margin-left: 6px;">${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)}%</span>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 12px;">
                    <div style="background: var(--bg-surface); padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-primary);">
                        <span style="font-size: 9.5px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">1. Fundamental Health</span>
                        <p style="font-size: 11.5px; color: var(--text-secondary); margin-top: 4px;">P/E: <strong>${stock.pe || 'N/A'}</strong> (${valuationTag}). ROE: <strong>${stock.roe}%</strong>. Debt/Equity: <strong>${stock.debtToEquity}</strong>.</p>
                    </div>
                    <div style="background: var(--bg-surface); padding: 10px; border-radius: var(--radius-md); border: 1px solid var(--border-primary);">
                        <span style="font-size: 9.5px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">2. Technical Momentum</span>
                        <p style="font-size: 11.5px; color: var(--text-secondary); margin-top: 4px;">RSI (14): <strong>${stock.rsi}</strong> (${rsiStatus}). Trend: <strong>${stock.trend}</strong>.</p>
                    </div>
                </div>

                <div style="background: var(--brand-very-light); border-left: 3px solid var(--brand-primary); padding: 10px 12px; border-radius: var(--radius-sm); font-size: 11.5px; color: var(--text-secondary); margin-bottom: 12px; line-height: 1.45;">
                    <strong>💡 AI Analyst Verdict:</strong> ${stock.name} demonstrates stable balance sheet ratios in the ${stock.sector} sector. Support at ${currencySymbol}${stock.support} and resistance at ${currencySymbol}${stock.resistance}.
                </div>

                <div style="display: flex; gap: 8px;">
                    <a href="market.html?symbol=${stock.symbol}" class="btn-primary" style="flex: 1; justify-content: center; font-size: 11.5px;">Open Full Stock Analysis →</a>
                    <a href="simulator.html?symbol=${stock.symbol}" class="btn-secondary" style="font-size: 11.5px;">Paper Trade</a>
                </div>
            </div>
        `;
    },

    // 4. AI Trade Judge & Scorecard Engine
    judgePaperTrade(transaction) {
        if (!transaction) return null;

        const prices = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getPrices() : {};
        const stats = GenYState.calculateTotalPortfolioValue(prices);
        const stock = prices[transaction.symbol] || { price: transaction.price };

        const tradeRiskWeight = (transaction.total / stats.totalValue) * 100;
        const riskScore = tradeRiskWeight <= 5.0 ? 95 : Math.max(20, 100 - (tradeRiskWeight - 5) * 15);
        const entryScore = transaction.thesis && transaction.thesis.length > 20 ? 90 : 70;
        const sizingScore = tradeRiskWeight <= 4.8 ? 95 : (tradeRiskWeight <= 5.0 ? 85 : 40);
        const overallScore = Math.round((riskScore * 0.4) + (entryScore * 0.3) + (sizingScore * 0.3));

        let feedbackGood = "You maintained discipline and sized the position within safe portfolio boundaries.";
        let feedbackImprove = "Record deeper technical invalidation levels to strengthen risk/reward ratios.";
        let recommendedLesson = { title: "Position Sizing & Risk Rules", url: "learning.html?lesson=risk-5percent-rule" };

        if (tradeRiskWeight > 5.0) {
            feedbackGood = "Trade execution was recorded successfully into your journal.";
            feedbackImprove = `Trade allocation (${tradeRiskWeight.toFixed(1)}%) breached the 5% Rule. Reduce share quantity on future orders.`;
            recommendedLesson = { title: "The 5% Risk Engine & Capital Preservation", url: "learning.html?lesson=risk-5percent-rule" };
        } else if (!transaction.reflection) {
            feedbackImprove = "Write a post-trade reflection note in your Trade Journal to cement your learning.";
            recommendedLesson = { title: "Trading Psychology & Journal Keeping", url: "learning.html?lesson=psychology-fomo" };
        }

        return {
            tradeId: transaction.id,
            symbol: transaction.symbol,
            overallScore,
            scores: {
                riskManagement: Math.round(riskScore),
                entryExecution: Math.round(entryScore),
                positionSizing: Math.round(sizingScore),
                learningDNA: overallScore
            },
            feedbackGood,
            feedbackImprove,
            recommendedLesson
        };
    },

    // 5. AI News Impact Analyzer
    analyzeNewsImpact(newsItem) {
        if (!newsItem) return null;
        const stock = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getStock(newsItem.symbol) : null;
        const sector = stock ? stock.sector : 'Broad Market';

        let sentimentBadge = newsItem.sentiment === 'positive' ? '🟢 Bullish Catalyst' : (newsItem.sentiment === 'negative' ? '🔴 Bearish Headwind' : '🟡 Neutral Macro');
        let expectedImpact = newsItem.sentiment === 'positive' ? 'Expected to expand valuation multiples and support price momentum.' : 'May cause short-term margin compression or consolidation.';

        return {
            headline: newsItem.title,
            sentimentBadge,
            affectedSector: sector,
            affectedTickers: [newsItem.symbol],
            macroAnalysis: `This announcement in ${sector} reflects sector-wide operating dynamics. ${expectedImpact}`,
            learningConcept: newsItem.learnConcept || `${sector} Fundamentals & Cash Flow Analysis`,
            lessonLink: `learning.html?lesson=${newsItem.lessonSlug || 'fundamentals-income'}`
        };
    },

    // 6. AI Tool Use / Function Calling Dispatcher
    async callTool(toolName, args = {}) {
        switch (toolName) {
            case 'getStockPrice':
                return (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getStock(args.symbol) : null;
            case 'getCompanyFinancials':
                const s = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getStock(args.symbol) : null;
                return s ? { pe: s.pe, pb: s.pb, eps: s.eps, roe: s.roe, roce: s.roce, debtToEquity: s.debtToEquity, revenue: s.revenue, netIncome: s.netIncome } : null;
            case 'getTechnicalIndicators':
                const st = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getStock(args.symbol) : null;
                return st ? { rsi: st.rsi, macd: st.macd, ema20: st.ema20, ema50: st.ema50, ema200: st.ema200, support: st.support, resistance: st.resistance, trend: st.trend } : null;
            case 'getPortfolio':
                const livePrices = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getPrices() : {};
                return GenYState.calculateTotalPortfolioValue(livePrices);
            case 'getLearningProgress':
                return {
                    completedLessons: GenYState.getCompletedLessons(),
                    gamification: GenYState.getGamification(),
                    dna: GenYState.getInvestorDNA()
                };
            default:
                return { error: `Tool ${toolName} not found` };
        }
    }
};
