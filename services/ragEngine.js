/**
 * GenY RAG (Retrieval-Augmented Generation) & Vector Embedding Engine
 * Implements: Embeddings calculation, Cosine Similarity Vector Retrieval, and Financial Curriculum Corpus
 */

class RAGEngine {
    constructor() {
        // Financial Learning Academy Corpus for Knowledge Grounding
        this.documents = [
            {
                id: 'doc_risk_01',
                title: '5% Single-Trade Risk Guardrail',
                category: 'RISK_MANAGEMENT',
                content: 'The 5% Risk Engine mandates that no single trade allocation exceeds 5% of overall portfolio cash plus mark-to-market equity. This guarantees survival through consecutive loss streaks, keeping maximum drawdown within recoverable limits (e.g. 5% loss requires only 5.26% gain to recover, whereas 50% loss requires 100% gain).',
                keywords: ['5%', 'risk', 'guardrail', 'position sizing', 'drawdown', 'capital preservation']
            },
            {
                id: 'doc_fund_02',
                title: 'Price to Earnings (P/E) Valuation',
                category: 'FUNDAMENTAL_ANALYSIS',
                content: 'The Price-to-Earnings (P/E) ratio compares current stock price against annual Earnings Per Share (EPS). A high P/E (>35) signals aggressive growth expectations or overvaluation, while a moderate P/E (<20) indicates mature value plays. Trailing P/E uses historical 12-month net income, while Forward P/E relies on analyst consensus.',
                keywords: ['pe', 'p/e', 'valuation', 'earnings', 'eps', 'growth', 'value']
            },
            {
                id: 'doc_tech_03',
                title: 'Exponential Moving Average (EMA) Ribbon & MACD',
                category: 'TECHNICAL_ANALYSIS',
                content: 'The 20 and 50 EMA crossovers confirm trend momentum. Moving Average Convergence Divergence (MACD) measures the distance between the 12-period and 26-period EMAs. A bullish MACD centerline crossover backed by expanding green histogram bars indicates strong institutional buying volume.',
                keywords: ['ema', 'macd', 'technical', 'crossover', 'moving average', 'momentum']
            },
            {
                id: 'doc_port_04',
                title: 'Herfindahl-Hirschman Index (HHI) & Sector Concentration',
                category: 'PORTFOLIO_MANAGEMENT',
                content: 'Portfolio diversification is measured quantitatively by summing squared percentage weights across sectors. An HHI score below 2,500 indicates a well-diversified portfolio across Technology, Banking, Energy, and Healthcare. Sector concentrations exceeding 40% expose traders to unsystematic industry shocks.',
                keywords: ['hhi', 'diversification', 'sector', 'concentration', 'portfolio', 'unsystematic risk']
            },
            {
                id: 'doc_psy_05',
                title: 'Loss Aversion & Trade Reflection Journaling',
                category: 'TRADING_PSYCHOLOGY',
                content: 'Behavioral economics proves that the psychological pain of losing money is twice as powerful as the pleasure of gaining. Maintaining a trade journal with emotional state annotations and disciplined stop-loss execution prevents revenge trading and impulse FOMO buying.',
                keywords: ['psychology', 'loss aversion', 'journal', 'fomo', 'discipline', 'revenge trading']
            }
        ];

        // Compute high-dimensional pseudo-embeddings for vector cosine retrieval
        this.vocabulary = this._buildVocabulary();
        this.embeddedDocs = this.documents.map(doc => ({
            ...doc,
            vector: this._computeEmbedding(doc.title + ' ' + doc.content + ' ' + doc.keywords.join(' '))
        }));
    }

    _buildVocabulary() {
        const vocab = new Set();
        for (const doc of this.documents) {
            const words = (doc.title + ' ' + doc.content + ' ' + doc.keywords.join(' '))
                .toLowerCase()
                .replace(/[^a-z0-9% ]/g, '')
                .split(/\s+/);
            words.forEach(w => { if (w.length > 2) vocab.add(w); });
        }
        return Array.from(vocab);
    }

    _computeEmbedding(text) {
        const words = text.toLowerCase().replace(/[^a-z0-9% ]/g, '').split(/\s+/);
        const freqMap = {};
        words.forEach(w => freqMap[w] = (freqMap[w] || 0) + 1);

        const vector = this.vocabulary.map(word => {
            const tf = (freqMap[word] || 0) / (words.length || 1);
            return tf;
        });

        // Normalize vector to unit length
        const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + (v * v), 0)) || 1;
        return vector.map(v => v / magnitude);
    }

    _cosineSimilarity(vecA, vecB) {
        let dotProduct = 0;
        for (let i = 0; i < vecA.length; i++) {
            dotProduct += (vecA[i] || 0) * (vecB[i] || 0);
        }
        return dotProduct;
    }

    /**
     * Vector Semantic Retrieval + Keyword Hybrid Search
     */
    search(query, topK = 2) {
        if (!query || typeof query !== 'string') return [];
        const queryVec = this._computeEmbedding(query);
        const queryLower = query.toLowerCase();

        const scored = this.embeddedDocs.map(doc => {
            const vectorScore = this._cosineSimilarity(queryVec, doc.vector);
            
            // Keyword boost
            let keywordMatches = 0;
            for (const kw of doc.keywords) {
                if (queryLower.includes(kw)) keywordMatches++;
            }
            const hybridScore = (vectorScore * 0.7) + (Math.min(1, keywordMatches * 0.2) * 0.3);

            return {
                id: doc.id,
                title: doc.title,
                category: doc.category,
                content: doc.content,
                score: parseFloat(hybridScore.toFixed(4))
            };
        });

        scored.sort((a, b) => b.score - a.score);
        return scored.filter(s => s.score > 0.05).slice(0, topK);
    }
}

module.exports = new RAGEngine();
