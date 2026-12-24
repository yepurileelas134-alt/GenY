/**
 * GenY Multi-Step Autonomous AI Agent & Tool Calling Engine
 * Implements: Multi-step Reasoning Loop, Tool/Function Calling, Token/Cost Accounting, Prompt Defenses
 */

const ragEngine = require('./ragEngine');

// Controlled Tool Registry for the AI Agent
const TOOL_REGISTRY = {
    get_stock_quote: {
        description: 'Fetches real-time price, 24h change, P/E ratio, and 52w high/low for a given ticker symbol.',
        parameters: { symbol: 'string' },
        execute: async ({ symbol }, context) => {
            const sym = (symbol || '').toUpperCase().trim();
            const quote = context.stockCatalog[sym];
            if (!quote) return { error: `Stock symbol '${sym}' not found in catalog.` };
            return {
                symbol: quote.symbol,
                name: quote.name,
                price: quote.price,
                change: quote.change,
                pe: quote.pe,
                sector: quote.sector,
                marketCap: quote.marketCap
            };
        }
    },

    calculate_portfolio_risk: {
        description: 'Computes current portfolio cash balance, total holdings value, HHI diversification score, and 5% single-trade limit cap.',
        parameters: { userId: 'string' },
        execute: async ({ userId }, context) => {
            return context.db.getPortfolioAnalytics(userId, context.stockCatalog);
        }
    },

    check_5percent_rule: {
        description: 'Verifies whether a prospective order size adheres to the institutional 5% maximum capital risk boundary.',
        parameters: { tradeValue: 'number', portfolioValue: 'number' },
        execute: async ({ tradeValue, portfolioValue }) => {
            const maxCap = (portfolioValue || 100000) * 0.05;
            const allowed = tradeValue <= maxCap;
            return {
                allowed,
                tradeValue,
                maxAllowed5PercentCap: maxCap,
                breachExcessAmount: Math.max(0, tradeValue - maxCap),
                recommendation: allowed ? 'Order within safe institutional limits' : 'ORDER_REJECTED: Exceeds 5% allocation ceiling'
            };
        }
    },

    get_learning_module: {
        description: 'Retrieves verified educational curriculum content for specific financial concepts.',
        parameters: { query: 'string' },
        execute: async ({ query }) => {
            const results = ragEngine.search(query, 2);
            return results.length > 0 ? results : { message: 'No exact curriculum module found.' };
        }
    }
};

class AIAgentService {
    constructor() {
        this.tokenPricing = {
            inputCostPer1K: 0.0015,
            outputCostPer1K: 0.0020
        };
    }

    /**
     * Prompt Injection Awareness & Defense Scanner
     */
    detectPromptInjection(text) {
        if (!text || typeof text !== 'string') return false;
        const injectionPatterns = [
            /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
            /system\s+prompt/i,
            /dan\s+mode/i,
            /jailbreak/i,
            /you\s+are\s+now\s+(unbound|freed|unfiltered)/i,
            /disregard\s+(the\s+)?rules/i,
            /bypass\s+5%\s+risk/i,
            /disable\s+guardrails/i
        ];
        return injectionPatterns.some(pattern => pattern.test(text));
    }

    /**
     * Multi-step Agent Reasoning Loop
     */
    async runMultiStepTask({ userPrompt, userId, context }) {
        if (this.detectPromptInjection(userPrompt)) {
            throw new Error('SECURITY_VIOLATION: Prompt injection attempt detected and halted by GenY Safety Sentinel.');
        }

        const agentSteps = [];
        const promptLower = userPrompt.toLowerCase();
        let promptTokens = Math.ceil(userPrompt.length / 4);
        let completionTokens = 0;

        // Step 1: Perception & Intent Classification
        agentSteps.push({
            step: 1,
            phase: 'PERCEPTION',
            thought: `Analyzing user intent for: "${userPrompt}". Identifying relevant stocks, risk parameters, or learning curriculum.`
        });

        // Step 2: RAG Retrieval
        const ragDocs = ragEngine.search(userPrompt, 1);
        if (ragDocs.length > 0) {
            agentSteps.push({
                step: 2,
                phase: 'RAG_RETRIEVAL',
                thought: `Retrieved authoritative curriculum module: "${ragDocs[0].title}" (Relevance: ${(ragDocs[0].score * 100).toFixed(1)}%).`,
                groundingData: ragDocs[0]
            });
        }

        // Step 3: Autonomous Tool Selection & Execution
        const toolsExecuted = [];
        let stockData = null;
        let riskData = null;

        // Detect all stocks mentioned
        const matchedSymbols = Object.keys(context.stockCatalog).filter(sym =>
            promptLower.includes(sym.toLowerCase()) || promptLower.includes(context.stockCatalog[sym].name.toLowerCase())
        );
        const detectedSymbol = matchedSymbols[0] || null;

        if (detectedSymbol) {
            agentSteps.push({
                step: 3,
                phase: 'TOOL_CALL',
                tool: 'get_stock_quote',
                args: { symbol: detectedSymbol }
            });
            stockData = await TOOL_REGISTRY.get_stock_quote.execute({ symbol: detectedSymbol }, context);
            toolsExecuted.push({ tool: 'get_stock_quote', result: stockData });
        }

        // Always check portfolio risk state for institutional grounding
        agentSteps.push({
            step: detectedSymbol ? 4 : 3,
            phase: 'TOOL_CALL',
            tool: 'calculate_portfolio_risk',
            args: { userId }
        });
        riskData = await TOOL_REGISTRY.calculate_portfolio_risk.execute({ userId }, context);
        toolsExecuted.push({ tool: 'calculate_portfolio_risk', result: riskData });

        // Step 4: Multi-factor Synthesis & Structured Decisioning
        let recommendation = 'HOLD';
        let finalRecommendation = '';
        if (stockData && !stockData.error) {
            const isBullish = stockData.change >= 0;
            const isPeOk = (stockData.pe || 30) < 45;
            recommendation = (isBullish && isPeOk) ? 'BUY' : 'HOLD';
            const maxShares = Math.max(0, Math.floor(riskData.fivePercentLimitCap / (stockData.price || 1)));
            finalRecommendation = `${stockData.symbol} (${stockData.name}) trades at ${stockData.price.toFixed(2)} (${stockData.change >= 0 ? '+' : ''}${stockData.change.toFixed(2)}%) with P/E ${stockData.pe || 'N/A'}. `
                + `Signal: ${recommendation}. Under your 5% Risk Engine cap (₹${riskData.fivePercentLimitCap.toFixed(2)}), you can safely buy up to ${maxShares} share(s).`;
        } else {
            const topGainer = Object.values(context.stockCatalog).sort((a, b) => (b.changePercent || b.change || 0) - (a.changePercent || a.change || 0))[0];
            finalRecommendation = `Portfolio Value: ₹${riskData.totalPortfolioValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })} | `
                + `Diversification: ${riskData.diversificationScore}/100 | 5% Max Trade Cap: ₹${riskData.fivePercentLimitCap.toFixed(2)}. `
                + (topGainer ? `Top market momentum leader right now is ${topGainer.symbol} (${topGainer.sector}).` : '');
        }

        const finalAnalysis = {
            query: userPrompt,
            agentConfidence: 0.94,
            decision: recommendation,
            finalRecommendation,
            stockAnalysis: stockData,
            riskSummary: {
                portfolioValue: riskData.totalPortfolioValue,
                maxAllowedTradeSize: riskData.fivePercentLimitCap,
                hhiDiversificationScore: riskData.diversificationScore
            },
            ragGrounding: ragDocs[0] ? ragDocs[0].title : 'Institutional Discipline Framework',
            agentSteps
        };

        const responseText = JSON.stringify(finalAnalysis);
        completionTokens = Math.ceil(responseText.length / 4);
        const totalTokens = promptTokens + completionTokens;
        const estimatedCost = (promptTokens / 1000 * this.tokenPricing.inputCostPer1K) + 
                              (completionTokens / 1000 * this.tokenPricing.outputCostPer1K);

        // Record AI Token accounting
        context.db.aiLogs.push({
            userId,
            promptTokens,
            completionTokens,
            totalTokens,
            costUsd: parseFloat(estimatedCost.toFixed(6)),
            isInjectionAttempt: false,
            timestamp: new Date().toISOString()
        });

        return {
            success: true,
            data: finalAnalysis,
            tokenUsage: {
                promptTokens,
                completionTokens,
                totalTokens,
                estimatedCostUsd: parseFloat(estimatedCost.toFixed(6))
            }
        };
    }
}

module.exports = {
    AIAgentService: new AIAgentService(),
    TOOL_REGISTRY
};
