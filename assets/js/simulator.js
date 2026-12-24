// GenY Real-Time Market Simulator & Asset Catalog
// Multi-asset simulated engine with complete fundamentals, technicals, indicators, and multi-timeframe candle generator

const GenYSimulator = {
    // 1. Global Market Indices
    INDICES: [
        { symbol: 'NIFTY 50', name: 'NSE NIFTY 50', country: 'India', value: 24835.40, change: 182.30, changePercent: 0.74, status: 'OPEN', currency: 'INR' },
        { symbol: 'SENSEX', name: 'BSE SENSEX 30', country: 'India', value: 81340.20, change: 520.10, changePercent: 0.64, status: 'OPEN', currency: 'INR' },
        { symbol: 'S&P 500', name: 'Standard & Poor 500', country: 'USA', value: 5634.12, change: 24.15, changePercent: 0.43, status: 'OPEN', currency: 'USD' },
        { symbol: 'NASDAQ', name: 'Nasdaq Composite', country: 'USA', value: 17890.45, change: 108.90, changePercent: 0.61, status: 'OPEN', currency: 'USD' },
        { symbol: 'DOW JONES', name: 'Dow Jones Industrial', country: 'USA', value: 40829.59, change: 125.40, changePercent: 0.31, status: 'OPEN', currency: 'USD' },
        { symbol: 'FTSE 100', name: 'FTSE 100 Index', country: 'UK', value: 8285.60, change: 20.80, changePercent: 0.25, status: 'OPEN', currency: 'GBP' },
        { symbol: 'DAX', name: 'DAX Performance-Index', country: 'Germany', value: 18633.10, change: 33.50, changePercent: 0.18, status: 'OPEN', currency: 'EUR' },
        { symbol: 'NIKKEI 225', name: 'Nikkei 225 Stock', country: 'Japan', value: 38288.23, change: 362.40, changePercent: 0.95, status: 'CLOSED', currency: 'JPY' },
        { symbol: 'HANG SENG', name: 'Hang Seng Index', country: 'Hong Kong', value: 17641.00, change: -21.30, changePercent: -0.12, status: 'CLOSED', currency: 'HKD' }
    ],

    // 2. Comprehensive Multi-Asset Stock Catalog
    STOCKS: [
        {
            symbol: 'RELIANCE',
            name: 'Reliance Industries Ltd.',
            sector: 'Energy',
            industry: 'Oil, Gas & Retail Conglomerate',
            exchange: 'NSE (India)',
            price: 2734.80,
            prevClose: 2722.50,
            high: 2749.90,
            low: 2715.00,
            high52: 3024.90,
            low52: 2180.00,
            marketCap: '₹18.5T',
            marketCapRaw: 1850000,
            currency: 'INR',
            pe: 25.40,
            pb: 2.15,
            eps: 107.65,
            roe: 11.2,
            roce: 12.8,
            debtToEquity: 0.38,
            divYield: '0.35%',
            revenue: '₹9,01,064 Cr',
            revenueGrowth: '+8.4%',
            netIncome: '₹69,621 Cr',
            profitGrowth: '+7.1%',
            vol: 0.14,
            rsi: 54.2,
            macd: 'Bullish Crossover (+4.2)',
            ema20: 2710.0,
            ema50: 2680.0,
            ema200: 2540.0,
            support: 2680.0,
            resistance: 2780.0,
            trend: 'Bullish Uptrend',
            description: 'Reliance Industries Limited is an Indian multinational conglomerate headquartered in Mumbai. Its businesses encompass energy, petrochemicals, retail, telecommunications (Jio), and renewable green energy.'
        },
        {
            symbol: 'TCS',
            name: 'Tata Consultancy Services',
            sector: 'IT Services',
            industry: 'IT Services & Digital Consulting',
            exchange: 'NSE (India)',
            price: 3980.00,
            prevClose: 3942.50,
            high: 4010.00,
            low: 3940.00,
            high52: 4250.00,
            low52: 3070.00,
            marketCap: '₹14.4T',
            marketCapRaw: 1440000,
            currency: 'INR',
            pe: 28.10,
            pb: 12.40,
            eps: 141.60,
            roe: 48.5,
            roce: 59.2,
            debtToEquity: 0.00,
            divYield: '1.15%',
            revenue: '₹2,40,893 Cr',
            revenueGrowth: '+6.8%',
            netIncome: '₹45,908 Cr',
            profitGrowth: '+9.2%',
            vol: 0.12,
            rsi: 61.4,
            macd: 'Strong Bullish (+12.8)',
            ema20: 3920.0,
            ema50: 3860.0,
            ema200: 3620.0,
            support: 3880.0,
            resistance: 4050.0,
            trend: 'Strong Uptrend',
            description: 'Tata Consultancy Services is the flagship IT services company of the Tata Group and the largest Indian IT firm by market capitalization, operating across 150 locations in 46 countries.'
        },
        {
            symbol: 'INFY',
            name: 'Infosys Ltd.',
            sector: 'IT Services',
            industry: 'Enterprise Cloud & Consulting',
            exchange: 'NSE (India)',
            price: 1560.20,
            prevClose: 1567.25,
            high: 1585.00,
            low: 1545.00,
            high52: 1760.00,
            low52: 1185.00,
            marketCap: '₹6.48T',
            marketCapRaw: 648000,
            currency: 'INR',
            pe: 22.80,
            pb: 7.80,
            eps: 68.40,
            roe: 32.1,
            roce: 40.5,
            debtToEquity: 0.00,
            divYield: '2.10%',
            revenue: '₹1,53,670 Cr',
            revenueGrowth: '+4.7%',
            netIncome: '₹26,233 Cr',
            profitGrowth: '+5.4%',
            vol: 0.16,
            rsi: 46.8,
            macd: 'Neutral Consolidation (-1.1)',
            ema20: 1572.0,
            ema50: 1550.0,
            ema200: 1480.0,
            support: 1520.0,
            resistance: 1610.0,
            trend: 'Sideways Consolidation',
            description: 'Infosys Limited is a global leader in next-generation digital services and consulting, helping clients in more than 50 countries navigate their digital cloud transformations.'
        },
        {
            symbol: 'HDFCBANK',
            name: 'HDFC Bank Ltd.',
            sector: 'Banking',
            industry: 'Private Commercial Banking',
            exchange: 'NSE (India)',
            price: 1680.00,
            prevClose: 1660.10,
            high: 1698.00,
            low: 1655.00,
            high52: 1820.00,
            low52: 1360.00,
            marketCap: '₹12.8T',
            marketCapRaw: 1280000,
            currency: 'INR',
            pe: 18.50,
            pb: 2.70,
            eps: 90.80,
            roe: 16.8,
            roce: 15.4,
            debtToEquity: 6.80,
            divYield: '1.05%',
            revenue: '₹2,85,500 Cr',
            revenueGrowth: '+22.1%',
            netIncome: '₹60,810 Cr',
            profitGrowth: '+37.2%',
            vol: 0.11,
            rsi: 58.6,
            macd: 'Bullish Momentum (+6.4)',
            ema20: 1650.0,
            ema50: 1620.0,
            ema200: 1580.0,
            support: 1630.0,
            resistance: 1720.0,
            trend: 'Accumulation Stage',
            description: 'HDFC Bank Limited is India\'s largest private sector bank by assets and market capitalization following its historic mega-merger with parent mortgage lender HDFC Ltd.'
        },
        {
            symbol: 'TATAMOTORS',
            name: 'Tata Motors Ltd.',
            sector: 'Automobile',
            industry: 'EV & Commercial Vehicles',
            exchange: 'NSE (India)',
            price: 985.40,
            prevClose: 965.10,
            high: 995.00,
            low: 960.00,
            high52: 1179.00,
            low52: 593.50,
            marketCap: '₹3.62T',
            marketCapRaw: 362000,
            currency: 'INR',
            pe: 16.20,
            pb: 3.40,
            eps: 60.80,
            roe: 24.6,
            roce: 21.3,
            debtToEquity: 1.15,
            divYield: '0.60%',
            revenue: '₹4,37,928 Cr',
            revenueGrowth: '+26.6%',
            netIncome: '₹31,807 Cr',
            profitGrowth: '+112.5%',
            vol: 0.22,
            rsi: 66.2,
            macd: 'Strong Bullish (+14.5)',
            ema20: 955.0,
            ema50: 920.0,
            ema200: 810.0,
            support: 940.0,
            resistance: 1020.0,
            trend: 'Strong Momentum Breakout',
            description: 'Tata Motors Limited is a $44 billion global automobile manufacturer of cars, utility vehicles, pick-ups, trucks, buses, and luxury Jaguar Land Rover (JLR) vehicles.'
        },
        {
            symbol: 'SBIN',
            name: 'State Bank of India',
            sector: 'Banking',
            industry: 'Public Sector Banking',
            exchange: 'NSE (India)',
            price: 764.00,
            prevClose: 755.60,
            high: 772.00,
            low: 752.00,
            high52: 912.00,
            low52: 555.00,
            marketCap: '₹6.82T',
            marketCapRaw: 682000,
            currency: 'INR',
            pe: 11.20,
            pb: 1.45,
            eps: 68.20,
            roe: 18.2,
            roce: 16.9,
            debtToEquity: 11.4,
            divYield: '1.80%',
            revenue: '₹4,06,000 Cr',
            revenueGrowth: '+18.4%',
            netIncome: '₹61,077 Cr',
            profitGrowth: '+21.6%',
            vol: 0.15,
            rsi: 52.4,
            macd: 'Neutral (+2.1)',
            ema20: 758.0,
            ema50: 748.0,
            ema200: 690.0,
            support: 740.0,
            resistance: 800.0,
            trend: 'Steady Uptrend',
            description: 'State Bank of India is a fortune 500 public sector banking institution and the largest commercial bank in India holding over 23% market share in deposits and loans.'
        },
        {
            symbol: 'TSLA',
            name: 'Tesla Inc.',
            sector: 'Automobile',
            industry: 'Clean Energy & Autonomous EV',
            exchange: 'NASDAQ (USA)',
            price: 240.23,
            prevClose: 215.48,
            high: 263.41,
            low: 212.00,
            high52: 299.29,
            low52: 138.80,
            marketCap: '$765B',
            marketCapRaw: 765000,
            currency: 'USD',
            pe: 75.30,
            pb: 11.20,
            eps: 3.19,
            roe: 21.0,
            roce: 18.5,
            debtToEquity: 0.08,
            divYield: '0.00%',
            revenue: '$96.8B',
            revenueGrowth: '+3.5%',
            netIncome: '$15.0B',
            profitGrowth: '-15.2%',
            vol: 0.35,
            rsi: 69.8,
            macd: 'Bullish Surge (+9.8)',
            ema20: 224.0,
            ema50: 208.0,
            ema200: 215.0,
            support: 215.0,
            resistance: 265.0,
            trend: 'High Volatility Reversal',
            description: 'Tesla, Inc. designs, develops, manufactures, sells, and leases electric vehicles, energy storage systems, and solar panels, while developing Full Self-Driving and AI robotics.'
        },
        {
            symbol: 'AAPL',
            name: 'Apple Inc.',
            sector: 'Technology',
            industry: 'Consumer Electronics & Services',
            exchange: 'NASDAQ (USA)',
            price: 224.50,
            prevClose: 222.10,
            high: 226.80,
            low: 221.40,
            high52: 237.23,
            low52: 164.08,
            marketCap: '$3.45T',
            marketCapRaw: 3450000,
            currency: 'USD',
            pe: 33.20,
            pb: 42.50,
            eps: 6.76,
            roe: 147.2,
            roce: 58.4,
            debtToEquity: 1.45,
            divYield: '0.55%',
            revenue: '$385.6B',
            revenueGrowth: '+2.8%',
            netIncome: '$101.4B',
            profitGrowth: '+5.2%',
            vol: 0.14,
            rsi: 59.3,
            macd: 'Steady Bullish (+3.4)',
            ema20: 220.0,
            ema50: 212.0,
            ema200: 195.0,
            support: 218.0,
            resistance: 235.0,
            trend: 'Quality Growth Uptrend',
            description: 'Apple Inc. designs, manufactures, and markets smartphones (iPhone), personal computers (Mac), tablets (iPad), wearables, and sells a variety of related cloud services.'
        },
        {
            symbol: 'MSFT',
            name: 'Microsoft Corp.',
            sector: 'Technology',
            industry: 'Cloud Infrastructure & Enterprise AI',
            exchange: 'NASDAQ (USA)',
            price: 418.90,
            prevClose: 415.20,
            high: 422.50,
            low: 414.00,
            high52: 468.35,
            low52: 315.18,
            marketCap: '$3.12T',
            marketCapRaw: 3120000,
            currency: 'USD',
            pe: 35.80,
            pb: 12.10,
            eps: 11.70,
            roe: 38.4,
            roce: 32.1,
            debtToEquity: 0.35,
            divYield: '0.72%',
            revenue: '$245.1B',
            revenueGrowth: '+15.2%',
            netIncome: '$88.1B',
            profitGrowth: '+20.1%',
            vol: 0.13,
            rsi: 53.7,
            macd: 'Neutral (+1.8)',
            ema20: 416.0,
            ema50: 422.0,
            ema200: 395.0,
            support: 405.0,
            resistance: 440.0,
            trend: 'Institutional Core Holding',
            description: 'Microsoft Corporation is an American multinational technology titan developing software, cloud infrastructure (Azure), enterprise services, gaming (Xbox), and Copilot AI systems.'
        },
        {
            symbol: 'NVIDIA',
            name: 'NVIDIA Corp.',
            sector: 'Technology',
            industry: 'AI Accelerators & Semiconductors',
            exchange: 'NASDAQ (USA)',
            price: 126.80,
            prevClose: 123.50,
            high: 129.20,
            low: 122.10,
            high52: 140.76,
            low52: 39.23,
            marketCap: '$3.11T',
            marketCapRaw: 3110000,
            currency: 'USD',
            pe: 58.40,
            pb: 48.20,
            eps: 2.17,
            roe: 115.0,
            roce: 94.2,
            debtToEquity: 0.18,
            divYield: '0.03%',
            revenue: '$79.8B',
            revenueGrowth: '+208.0%',
            netIncome: '$42.6B',
            profitGrowth: '+580.0%',
            vol: 0.38,
            rsi: 64.1,
            macd: 'Bullish Momentum (+5.9)',
            ema20: 121.0,
            ema50: 118.0,
            ema200: 89.0,
            support: 115.0,
            resistance: 135.0,
            trend: 'Hyper-Growth Leader',
            description: 'NVIDIA Corporation is the pioneer of GPU-accelerated computing and the dominant provider of AI training hardware and CUDA software for generative AI data centers globally.'
        },
        {
            symbol: 'AMZN',
            name: 'Amazon.com Inc.',
            sector: 'Technology',
            industry: 'E-Commerce & AWS Cloud',
            exchange: 'NASDAQ (USA)',
            price: 182.40,
            prevClose: 180.10,
            high: 184.90,
            low: 179.30,
            high52: 201.20,
            low52: 118.29,
            marketCap: '$1.90T',
            marketCapRaw: 1900000,
            currency: 'USD',
            pe: 42.10,
            pb: 8.60,
            eps: 4.33,
            roe: 21.8,
            roce: 17.5,
            debtToEquity: 0.62,
            divYield: '0.00%',
            revenue: '$574.8B',
            revenueGrowth: '+12.5%',
            netIncome: '$30.4B',
            profitGrowth: '+220.0%',
            vol: 0.20,
            rsi: 55.8,
            macd: 'Bullish (+2.7)',
            ema20: 180.0,
            ema50: 183.0,
            ema200: 168.0,
            support: 175.0,
            resistance: 192.0,
            trend: 'Expanding Profit Margins',
            description: 'Amazon.com, Inc. focuses on e-commerce, cloud computing (AWS), digital streaming, artificial intelligence, and advertising services with massive global scale.'
        },
        {
            symbol: 'BTCUSD',
            name: 'Bitcoin / USD',
            sector: 'Cryptocurrency',
            industry: 'Decentralized Digital Asset',
            exchange: 'Global Crypto Feed',
            price: 61850.00,
            prevClose: 60200.00,
            high: 62450.00,
            low: 59800.00,
            high52: 73750.00,
            low52: 25120.00,
            marketCap: '$1.22T',
            marketCapRaw: 1220000,
            currency: 'USD',
            pe: 0,
            pb: 0,
            eps: 0,
            roe: 0,
            roce: 0,
            debtToEquity: 0,
            divYield: '0.00%',
            revenue: 'N/A',
            revenueGrowth: 'N/A',
            netIncome: 'N/A',
            profitGrowth: 'N/A',
            vol: 0.48,
            rsi: 58.2,
            macd: 'Bullish Trend (+412.0)',
            ema20: 60500.0,
            ema50: 59200.0,
            ema200: 54100.0,
            support: 58500.0,
            resistance: 64000.0,
            trend: '24/7 Digital Momentum',
            description: 'Bitcoin is a decentralized peer-to-peer cryptocurrency and store of value secured by proof-of-work cryptographic blockchain consensus.'
        }
    ],

    // 3. Sector Performance Index
    SECTOR_PERFORMANCE: [
        { sector: 'Technology', change: +1.84, leader: 'NVIDIA (+2.67%)', status: 'Leading' },
        { sector: 'Automobile', change: +1.42, leader: 'TATAMOTORS (+2.10%)', status: 'Leading' },
        { sector: 'Banking', change: +0.95, leader: 'HDFCBANK (+1.20%)', status: 'Steady' },
        { sector: 'IT Services', change: +0.68, leader: 'TCS (+0.95%)', status: 'Steady' },
        { sector: 'Energy', change: +0.45, leader: 'RELIANCE (+0.45%)', status: 'Neutral' },
        { sector: 'Cryptocurrency', change: +2.74, leader: 'BTCUSD (+2.74%)', status: 'High Volatility' }
    ],

    NEWS_TEMPLATES: [
        { title: "announces robust Q3 quarterly revenue expansion beating analyst consensus.", type: "earnings", sentiment: "positive", category: "Company Earnings" },
        { title: "secures major institutional digital infrastructure partnership worth multi-million dollars.", type: "deal", sentiment: "positive", category: "Expansion & M&A" },
        { title: "regulatory committee schedules standard operational policy review.", type: "regulatory", sentiment: "neutral", category: "Macro Regulation" },
        { title: "unveils breakthrough enterprise AI tooling suite to optimize gross margins.", type: "ai", sentiment: "positive", category: "Technology Innovation" },
        { title: "faces temporary supply chain input cost pressures in key manufacturing segments.", type: "supply", sentiment: "negative", category: "Supply Chain" },
        { title: "analyst upgrades long-term target price citing sustained balance sheet strength.", type: "brokerage", sentiment: "positive", category: "Analyst Rating" }
    ],

    CALENDAR_EVENTS: [
        { date: "Tomorrow, 09:15 IST", event: "NSE & BSE Weekly Derivatives Expiry", type: "macro", impact: "high" },
        { date: "Aug 28, 2026", event: "US Federal Reserve Interest Rate Decision", type: "macro", impact: "high" },
        { date: "Sep 02, 2026", event: "Reliance Industries Board Meeting for Clean Energy Spinoff", type: "corporate", impact: "medium" },
        { date: "Sep 06, 2026", event: "RBI Monetary Policy Committee (MPC) Key Rate Review", type: "policy", impact: "high" },
        { date: "Sep 12, 2026", event: "TCS & Infosys Global Enterprise Tech Summit", type: "earnings", impact: "medium" }
    ],

    initialize() {
        let currentPrices = localStorage.getItem('geny_live_prices');
        if (!currentPrices) {
            currentPrices = {};
            this.STOCKS.forEach(stock => {
                const initialHistory = this.generateSyntheticCandles(stock.price, 30);
                currentPrices[stock.symbol] = {
                    ...stock,
                    change: parseFloat(((stock.price - stock.prevClose) / stock.prevClose * 100).toFixed(2)),
                    history: initialHistory.map(c => c.close),
                    candles: initialHistory
                };
            });
            localStorage.setItem('geny_live_prices', JSON.stringify(currentPrices));
        }

        if (!localStorage.getItem('geny_news')) {
            const initialNews = [
                {
                    id: 'NWS-INIT-1',
                    timestamp: new Date(Date.now() - 1800000).toISOString(),
                    symbol: 'NVIDIA',
                    title: 'NVIDIA expands AI inference supercluster production to meet record cloud enterprise demand.',
                    sentiment: 'positive',
                    category: 'Technology Innovation',
                    summary: 'NVIDIA announced accelerated production milestones for data center GPUs. Operating margins remain at historic highs.',
                    whyItMatters: 'Accelerates AI infrastructure spending across tech giants (Microsoft, Amazon, Apple).',
                    learnConcept: 'Operating Margin & Revenue Multiples',
                    lessonSlug: 'fundamentals-income'
                },
                {
                    id: 'NWS-INIT-2',
                    timestamp: new Date(Date.now() - 4200000).toISOString(),
                    symbol: 'RELIANCE',
                    title: 'Reliance Retail and Jio platforms announce unified omnichannel digital commerce rollout.',
                    sentiment: 'positive',
                    category: 'Expansion & M&A',
                    summary: 'Integrated 5G network coverage now powering over 18,000 retail storefronts nationwide with automated logistics.',
                    whyItMatters: 'Positions conglomerate for sustained domestic consumer market dominance.',
                    learnConcept: 'Conglomerate Valuation & SOTP',
                    lessonSlug: 'fundamentals-valuation'
                },
                {
                    id: 'NWS-INIT-3',
                    timestamp: new Date(Date.now() - 8400000).toISOString(),
                    symbol: 'HDFCBANK',
                    title: 'HDFC Bank deposits grow 18% YoY post-merger integration, loan-to-deposit ratio normalizes.',
                    sentiment: 'positive',
                    category: 'Company Earnings',
                    summary: 'Credit quality indicators remain pristine with gross non-performing assets (GNPA) at industry-leading lows.',
                    whyItMatters: 'Validates long-term merger synergy hypothesis and lowers risk profile.',
                    learnConcept: 'NPA & Banking Valuation Metrics',
                    lessonSlug: 'fundamentals-balance-sheet'
                },
                {
                    id: 'NWS-INIT-4',
                    timestamp: new Date(Date.now() - 14400000).toISOString(),
                    symbol: 'TCS',
                    title: 'TCS signs $1.2B digital transformation deal with European financial group.',
                    sentiment: 'positive',
                    category: 'Expansion & M&A',
                    summary: 'Multi-year engagement highlights resilience in enterprise IT spending despite macro interest rate environment.',
                    whyItMatters: 'Demonstrates resilient cash flows and order book durability.',
                    learnConcept: 'Free Cash Flow (FCF) Valuation',
                    lessonSlug: 'fundamentals-cash-flow'
                }
            ];
            localStorage.setItem('geny_news', JSON.stringify(initialNews));
        }

        if (!localStorage.getItem('geny_notifications')) {
            localStorage.setItem('geny_notifications', JSON.stringify([]));
        }

        this.startSimulation();
    },

    generateSyntheticCandles(basePrice, count = 30) {
        const candles = [];
        let price = basePrice * 0.96;
        const now = Date.now();
        const intervalMs = 60000 * 5; // 5 min interval

        for (let i = count; i >= 0; i--) {
            const time = new Date(now - i * intervalMs).toISOString();
            const open = price;
            const fluctuation = (Math.random() - 0.48) * (basePrice * 0.008);
            const close = Math.max(0.1, parseFloat((open + fluctuation).toFixed(2)));
            const high = Math.max(open, close) + Math.random() * (basePrice * 0.003);
            const low = Math.min(open, close) - Math.random() * (basePrice * 0.003);
            const volume = Math.floor(Math.random() * 45000) + 5000;

            candles.push({
                time,
                open: parseFloat(open.toFixed(2)),
                high: parseFloat(high.toFixed(2)),
                low: parseFloat(low.toFixed(2)),
                close: parseFloat(close.toFixed(2)),
                volume
            });
            price = close;
        }
        return candles;
    },

    getPrices() {
        return JSON.parse(localStorage.getItem('geny_live_prices') || '{}');
    },

    getStock(symbol) {
        if (!symbol) return null;
        const prices = this.getPrices();
        const upper = symbol.toUpperCase().trim();
        return prices[upper] || this.STOCKS.find(s => s.symbol === upper) || null;
    },

    getNews() {
        return JSON.parse(localStorage.getItem('geny_news') || '[]');
    },

    getCalendarEvents() {
        return this.CALENDAR_EVENTS || [];
    },

    getNotifications() {
        return JSON.parse(localStorage.getItem('geny_notifications') || '[]');
    },

    addNotification(text, type = 'info', category = 'SYSTEM_ALERT', symbol = null) {
        const notifications = this.getNotifications();
        const notification = {
            id: 'NOT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            timestamp: new Date().toISOString(),
            text,
            type, // 'info', 'success', 'danger', 'warn', 'alert'
            category,
            symbol,
            read: false
        };
        notifications.unshift(notification);
        if (notifications.length > 50) notifications.pop();
        localStorage.setItem('geny_notifications', JSON.stringify(notifications));
        window.dispatchEvent(new CustomEvent('geny_notifications_updated'));
    },

    clearNotifications() {
        localStorage.setItem('geny_notifications', JSON.stringify([]));
        window.dispatchEvent(new CustomEvent('geny_notifications_updated'));
    },

    startSimulation() {
        setInterval(() => {
            const currentPrices = this.getPrices();
            const hasState = (typeof GenYState !== 'undefined');
            const alerts = hasState ? GenYState.getAlerts() : JSON.parse(localStorage.getItem('geny_alerts') || '[]');
            let alertsChanged = false;
            const updatedSymbols = [];

            for (const [symbol, stock] of Object.entries(currentPrices)) {
                const volFactor = stock.vol || 0.15;
                const changePercent = (Math.random() - 0.49) * 2 * volFactor * 0.04;
                const oldPrice = stock.price;
                const newPrice = Math.max(0.1, parseFloat((oldPrice * (1 + changePercent)).toFixed(2)));

                stock.price = newPrice;
                stock.high = Math.max(stock.high, newPrice);
                stock.low = Math.min(stock.low, newPrice);
                stock.change = parseFloat(((newPrice - stock.prevClose) / stock.prevClose * 100).toFixed(2));
                stock.tickDirection = newPrice >= oldPrice ? 'up' : 'down';

                if (!stock.history) stock.history = [];
                stock.history.push(newPrice);
                if (stock.history.length > 40) stock.history.shift();

                updatedSymbols.push(symbol);

                // Check Price Alerts
                alerts.forEach(alert => {
                    const isActive = alert.active !== false;
                    const cond = String(alert.condition || alert.type || 'above').toLowerCase();
                    if (isActive && alert.symbol === symbol) {
                        let triggered = false;
                        let text = '';
                        const curr = stock.currency === 'USD' ? '$' : '₹';
                        if (cond === 'above' && newPrice >= alert.targetPrice) {
                            triggered = true;
                            text = `🎯 Price Alert: ${symbol} rose above target ${curr}${alert.targetPrice.toFixed(2)} (Current: ${curr}${newPrice.toFixed(2)})`;
                        } else if (cond === 'below' && newPrice <= alert.targetPrice) {
                            triggered = true;
                            text = `🎯 Price Alert: ${symbol} dropped below target ${curr}${alert.targetPrice.toFixed(2)} (Current: ${curr}${newPrice.toFixed(2)})`;
                        }

                        if (triggered) {
                            alert.active = false;
                            alertsChanged = true;
                            this.addNotification(text, 'alert', 'PRICE_ALERT', symbol);
                            if (typeof GenYNav !== 'undefined') {
                                GenYNav.showToast(text, 'info');
                            }
                        }
                    }
                });
            }

            localStorage.setItem('geny_live_prices', JSON.stringify(currentPrices));
            if (alertsChanged) {
                localStorage.setItem('geny_alerts', JSON.stringify(alerts));
                if (hasState) {
                    GenYState._saveState(`alerts_${GenYState.getUserId()}`, alerts);
                }
                window.dispatchEvent(new CustomEvent('geny_alerts_updated'));
            }

            // Check Simulated Pending Orders
            this.processPendingOrders(currentPrices);

            // Dispatch global tick event
            window.dispatchEvent(new CustomEvent('geny_prices_updated', { detail: { currentPrices, updatedSymbols } }));

            // 2% chance per tick to generate live educational news
            if (Math.random() < 0.02) {
                this.generateRandomNews();
            }
        }, 2800);
    },

    processPendingOrders(prices) {
        let pending = JSON.parse(localStorage.getItem('geny_pending_orders') || '[]');
        if (pending.length === 0) return;

        let changed = false;
        const hasState = (typeof GenYState !== 'undefined');
        const completed = hasState ? GenYState.getTransactions() : JSON.parse(localStorage.getItem('geny_transactions') || '[]');
        const holdings = hasState ? GenYState.getHoldings() : JSON.parse(localStorage.getItem('geny_holdings') || '{}');
        let wallet = hasState ? GenYState.getWallet() : JSON.parse(localStorage.getItem('geny_wallet') || '100000');
        const stillPending = [];

        for (const order of pending) {
            const stock = prices[order.symbol];
            if (!stock) {
                stillPending.push(order);
                continue;
            }

            let execute = false;
            if (order.type === 'BUY' && stock.price <= order.limitPrice) execute = true;
            if (order.type === 'SELL' && stock.price >= order.limitPrice) execute = true;

            if (execute) {
                changed = true;
                const totalCost = order.quantity * stock.price;
                if (order.type === 'BUY') {
                    if (totalCost <= wallet) {
                        wallet -= totalCost;
                        if (hasState) GenYState.updateWallet(-totalCost);
                        if (!holdings[order.symbol]) {
                            holdings[order.symbol] = { symbol: order.symbol, quantity: 0, avgBuyPrice: 0 };
                        }
                        const prev = holdings[order.symbol];
                        const newQty = prev.quantity + order.quantity;
                        const newAvg = parseFloat((((prev.quantity * prev.avgBuyPrice) + totalCost) / newQty).toFixed(2));
                        holdings[order.symbol] = { symbol: order.symbol, quantity: newQty, avgBuyPrice: newAvg };
                        if (hasState) {
                            GenYState.saveHoldings(holdings);
                            GenYState.addTransaction('BUY', order.symbol, order.quantity, stock.price, 'Limit Order Fill', order.thesis || 'Automated limit order fill.');
                        } else {
                            order.status = 'COMPLETED';
                            order.executedPrice = stock.price;
                            order.executedAt = new Date().toISOString();
                            completed.unshift(order);
                        }
                        this.addNotification(`⚡ Limit Order Executed: Bought ${order.quantity} shares of ${order.symbol} @ ₹${stock.price.toFixed(2)}`, 'success', 'ORDER_EXECUTION', order.symbol);
                    } else {
                        order.status = 'CANCELLED';
                        this.addNotification(`❌ Limit Order Failed: Insufficient cash balance to execute ${order.symbol}`, 'danger', 'ORDER_EXECUTION', order.symbol);
                    }
                } else {
                    const held = holdings[order.symbol];
                    if (held && held.quantity >= order.quantity) {
                        wallet += totalCost;
                        if (hasState) GenYState.updateWallet(totalCost);
                        held.quantity -= order.quantity;
                        if (held.quantity === 0) delete holdings[order.symbol];
                        if (hasState) {
                            GenYState.saveHoldings(holdings);
                            GenYState.addTransaction('SELL', order.symbol, order.quantity, stock.price, 'Limit / Stop Fill', order.thesis || 'Automated limit/stop exit fill.');
                        } else {
                            order.status = 'COMPLETED';
                            order.executedPrice = stock.price;
                            order.executedAt = new Date().toISOString();
                            completed.unshift(order);
                        }
                        this.addNotification(`⚡ Limit Order Executed: Sold ${order.quantity} shares of ${order.symbol} @ ₹${stock.price.toFixed(2)}`, 'success', 'ORDER_EXECUTION', order.symbol);
                    } else {
                        order.status = 'CANCELLED';
                        this.addNotification(`❌ Limit Order Cancelled: Insufficient shares to execute sale of ${order.symbol}`, 'danger', 'ORDER_EXECUTION', order.symbol);
                    }
                }
            } else {
                stillPending.push(order);
            }
        }

        if (changed) {
            localStorage.setItem('geny_pending_orders', JSON.stringify(stillPending));
            if (!hasState) {
                localStorage.setItem('geny_transactions', JSON.stringify(completed));
                localStorage.setItem('geny_holdings', JSON.stringify(holdings));
                localStorage.setItem('geny_wallet', JSON.stringify(wallet));
            }
            window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
        }
    },

    generateRandomNews() {
        const prices = this.getPrices();
        const symbols = Object.keys(prices);
        const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
        const stock = prices[randomSymbol];
        const template = this.NEWS_TEMPLATES[Math.floor(Math.random() * this.NEWS_TEMPLATES.length)];

        const newsList = this.getNews();
        const newNews = {
            id: 'NWS-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            timestamp: new Date().toISOString(),
            symbol: randomSymbol,
            title: `${randomSymbol} ${template.title}`,
            sentiment: template.sentiment,
            category: template.category,
            summary: `${stock.name} released updates corresponding to ${template.category.toLowerCase()}. Operating momentum and market liquidity remain active.`,
            whyItMatters: `Affects short-term price momentum and relative valuation in the ${stock.sector} sector.`,
            learnConcept: `${stock.sector} Analysis & Valuation Dynamics`,
            lessonSlug: 'technical-volume'
        };

        newsList.unshift(newNews);
        if (newsList.length > 40) newsList.pop();
        localStorage.setItem('geny_news', JSON.stringify(newsList));
        this.addNotification(`📰 News: ${newNews.title}`, 'info', 'MARKET_NEWS', randomSymbol);
        window.dispatchEvent(new CustomEvent('geny_news_updated'));
    }
};

// Initialize simulator immediately
GenYSimulator.initialize();
