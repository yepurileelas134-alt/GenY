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

    // 2. AI Tutor Conversational Engine (RAG + Portfolio + Market Intelligence)
    generateTutorResponse(userInput) {
        const query = userInput.toLowerCase().trim();
        const ragMatches = this.searchKnowledgeBase(query);
        const livePrices = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getPrices() : {};
        const stats = GenYState.calculateTotalPortfolioValue(livePrices);

        // Find all matching stocks mentioned in query
        const matchedStocks = [];
        for (const [sym, stock] of Object.entries(livePrices)) {
            if (query.includes(sym.toLowerCase()) || query.includes(stock.name.toLowerCase())) {
                matchedStocks.push(stock);
            }
        }

        // Case A: Side-by-side comparison of 2 stocks
        if (matchedStocks.length >= 2) {
            return this.generateStockComparison(matchedStocks[0], matchedStocks[1]);
        }

        // Case B: Portfolio Audit / Holdings / Risk / "What should I buy?"
        if (/portfolio|holding|balance|cash|pnl|profit|loss|audit|my risk|what should i buy|recommend|suggest/i.test(query) && matchedStocks.length === 0) {
            return this.generatePortfolioAudit(stats, livePrices);
        }

        // Case C: Market Scanner (Top Gainers, Oversold, Undervalued)
        if (/gainer|loser|oversold|undervalued|best stock|market today|top stock|momentum/i.test(query) && matchedStocks.length === 0) {
            const all = Object.values(livePrices);
            const topGainers = [...all].sort((a, b) => b.change - a.change).slice(0, 3);
            const valuePicks = [...all].filter(s => s.pe && s.pe < 26).sort((a, b) => a.pe - b.pe).slice(0, 3);
            return `
                <div style="margin-bottom:8px;">
                    <strong style="color:var(--text-primary); font-size:13.5px;">📊 GenY AI Live Market Scanner</strong>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px;">
                    <div style="background:var(--bg-surface); padding:10px; border-radius:8px; border:1px solid var(--border-primary);">
                        <div style="font-size:10px; font-weight:800; color:var(--color-profit); text-transform:uppercase; margin-bottom:6px;">Top Momentum Leaders</div>
                        ${topGainers.map(s => `<div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:4px;"><strong>${s.symbol}</strong><span style="color:${s.change >= 0 ? 'var(--color-profit)' : 'var(--color-loss)'}; font-weight:700;">${s.change >= 0 ? '+' : ''}${s.change.toFixed(2)}%</span></div>`).join('')}
                    </div>
                    <div style="background:var(--bg-surface); padding:10px; border-radius:8px; border:1px solid var(--border-primary);">
                        <div style="font-size:10px; font-weight:800; color:var(--brand-primary); text-transform:uppercase; margin-bottom:6px;">Value Multiples (Low P/E)</div>
                        ${valuePicks.map(s => `<div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:4px;"><strong>${s.symbol}</strong><span style="font-family:var(--font-mono);">P/E ${s.pe}</span></div>`).join('')}
                    </div>
                </div>
                <div style="background:var(--brand-very-light); border-left:3px solid var(--brand-primary); padding:9px 12px; border-radius:4px; font-size:11.5px; color:var(--text-secondary);">
                    <strong>5% Risk Reminder:</strong> Your single-trade limit is <strong>₹${stats.fivePercentLimit.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong>. Click <a href="research.html" style="color:var(--brand-primary); font-weight:700;">Stock Screener</a> or <a href="simulator.html" style="color:var(--brand-primary); font-weight:700;">Paper Trading</a> to execute safely.
                </div>
            `;
        }

        // Case D: Single Stock Deep Dive
        if (matchedStocks.length === 1) {
            return this.generateStockAnalystSummary(matchedStocks[0].symbol);
        }

        // Case E: RAG Curriculum Concept Match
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
                    <span style="font-size: 11.5px; font-weight: 600; color: var(--text-primary);"><i class="fa-solid fa-graduation-cap" style="color:var(--brand-primary); margin-right:6px;"></i>Recommended Curriculum Lesson:</span>
                    <a href="learning.html?lesson=${bestMatch.lessonSlug}" class="btn-primary" style="font-size: 11px; padding: 4px 10px; text-decoration:none;">Open Lesson →</a>
                </div>
            `;
        }

        // Case F: Contextual Intelligent Assistant with 1-Click Prompts
        return `
            <div style="margin-bottom: 8px;">
                <strong style="color: var(--text-primary); font-size: 13.5px;">🤖 GenY AI Financial Copilot</strong>
            </div>
            <p style="font-size: 12px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 10px;">
                Your portfolio stands at <strong>₹${stats.totalValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong> (5% Safe Trade Cap: <strong>₹${stats.fivePercentLimit.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong>). Ask me to audit your holdings, compare any two stocks, or explain indicators:
            </p>
            <div style="display: flex; flex-direction: column; gap: 6px;">
                <div style="padding: 7px 10px; background: var(--bg-surface); border: 1px solid var(--border-primary); border-radius: var(--radius-sm); font-size: 11.5px; color: var(--brand-primary); font-weight:600; cursor: pointer;" onclick="GenYAIPage.triggerPrompt('Audit my portfolio risk and holdings')">
                    • "Audit my portfolio risk and holdings"
                </div>
                <div style="padding: 7px 10px; background: var(--bg-surface); border: 1px solid var(--border-primary); border-radius: var(--radius-sm); font-size: 11.5px; color: var(--brand-primary); font-weight:600; cursor: pointer;" onclick="GenYAIPage.triggerPrompt('Compare TCS vs INFY')">
                    • "Compare TCS vs INFY fundamentals and momentum"
                </div>
                <div style="padding: 7px 10px; background: var(--bg-surface); border: 1px solid var(--border-primary); border-radius: var(--radius-sm); font-size: 11.5px; color: var(--brand-primary); font-weight:600; cursor: pointer;" onclick="GenYAIPage.triggerPrompt('What are the top gainers and best value stocks today?')">
                    • "What are the top gainers and best value stocks today?"
                </div>
            </div>
            <div style="margin-top: 10px; font-size: 10px; color: var(--text-muted);">
                ⚠️ Educational simulation only. GenY enforces 5% capital preservation rules.
            </div>
        `;
    },

    generatePortfolioAudit(stats, livePrices) {
        const holdings = GenYState.getHoldings();
        const heldKeys = Object.keys(holdings).filter(k => holdings[k].quantity > 0);
        const risk = (typeof GenYRiskEngine !== 'undefined') ? GenYRiskEngine.calculatePortfolioRiskMetrics() : { diversificationScore: 100, hhi: 0, advice: 'Portfolio balanced.' };
        const pnlSign = stats.netPnL >= 0 ? '+' : '';
        const pnlColor = stats.netPnL >= 0 ? 'var(--color-profit)' : 'var(--color-loss)';

        return `
            <div style="margin-bottom:8px;">
                <strong style="color:var(--text-primary); font-size:13.5px;">🛡️ AI Portfolio &amp; Risk Health Audit</strong>
            </div>
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:10px;">
                <div style="background:var(--bg-surface); padding:8px; border-radius:6px; border:1px solid var(--border-primary);">
                    <span style="font-size:9.5px; color:var(--text-muted); text-transform:uppercase; font-weight:700;">Total Equity</span>
                    <div style="font-family:var(--font-mono); font-weight:800;">₹${stats.totalValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                </div>
                <div style="background:var(--bg-surface); padding:8px; border-radius:6px; border:1px solid var(--border-primary);">
                    <span style="font-size:9.5px; color:var(--text-muted); text-transform:uppercase; font-weight:700;">Unrealized P&amp;L</span>
                    <div style="font-family:var(--font-mono); font-weight:800; color:${pnlColor};">${pnlSign}₹${stats.netPnL.toFixed(0)}</div>
                </div>
                <div style="background:var(--bg-surface); padding:8px; border-radius:6px; border:1px solid var(--border-primary);">
                    <span style="font-size:9.5px; color:var(--text-muted); text-transform:uppercase; font-weight:700;">Div Score / HHI</span>
                    <div style="font-family:var(--font-mono); font-weight:800; color:var(--brand-primary);">${risk.diversificationScore}/100 (${risk.hhi})</div>
                </div>
            </div>
            <div style="background:var(--brand-very-light); border-left:3px solid var(--brand-primary); padding:10px 12px; border-radius:4px; font-size:11.5px; color:var(--text-secondary); margin-bottom:10px;">
                <strong>AI Mentor Verdict:</strong> You hold <strong>${heldKeys.length} active position(s)</strong> with <strong>₹${stats.wallet.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong> liquid cash. ${risk.advice} Your next max trade under the 5% rule is <strong>₹${stats.fivePercentLimit.toFixed(2)}</strong>.
            </div>
            <div style="display:flex; gap:8px;">
                <a href="portfolio.html" class="btn-secondary" style="font-size:11px; text-decoration:none;">Inspect Portfolio →</a>
                <a href="simulator.html" class="btn-primary" style="font-size:11px; text-decoration:none;">Open Paper Trading</a>
            </div>
        `;
    },

    generateStockComparison(a, b) {
        const currA = a.currency === 'USD' ? '$' : '₹';
        const currB = b.currency === 'USD' ? '$' : '₹';
        const winner = ((a.roe || 0) - (a.pe || 30) * 0.4) >= ((b.roe || 0) - (b.pe || 30) * 0.4) ? a : b;
        return `
            <div style="margin-bottom:8px;">
                <strong style="color:var(--text-primary); font-size:13.5px;">⚖️ AI Head-to-Head Comparison: ${a.symbol} vs ${b.symbol}</strong>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px;">
                <div style="background:var(--bg-surface); padding:10px; border-radius:8px; border:1px solid var(--border-primary);">
                    <div style="font-weight:800; color:var(--brand-primary);">${a.symbol} (${currA}${a.price.toFixed(2)})</div>
                    <div style="font-size:11px; color:var(--text-secondary); margin-top:4px;">P/E: <strong>${a.pe || 'N/A'}</strong> · ROE: <strong>${a.roe}%</strong><br>RSI: <strong>${a.rsi}</strong> · 24h: <strong>${a.change >= 0 ? '+' : ''}${a.change.toFixed(2)}%</strong></div>
                </div>
                <div style="background:var(--bg-surface); padding:10px; border-radius:8px; border:1px solid var(--border-primary);">
                    <div style="font-weight:800; color:var(--purple-primary);">${b.symbol} (${currB}${b.price.toFixed(2)})</div>
                    <div style="font-size:11px; color:var(--text-secondary); margin-top:4px;">P/E: <strong>${b.pe || 'N/A'}</strong> · ROE: <strong>${b.roe}%</strong><br>RSI: <strong>${b.rsi}</strong> · 24h: <strong>${b.change >= 0 ? '+' : ''}${b.change.toFixed(2)}%</strong></div>
                </div>
            </div>
            <div style="background:var(--brand-very-light); border-left:3px solid var(--brand-primary); padding:9px 12px; border-radius:4px; font-size:11.5px; color:var(--text-secondary);">
                <strong>💡 AI Quality Edge:</strong> <strong>${winner.symbol}</strong> currently scores stronger on return efficiency vs valuation multiple (ROE ${winner.roe}% at P/E ${winner.pe || 'N/A'}).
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
