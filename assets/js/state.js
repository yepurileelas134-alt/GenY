// GenY Core State & Learning Management System
// Controls Paper Trading Wallet, Holdings, Trade Journal, Learning DNA, XP, and Persistence

const GenYState = {
    DEFAULT_CASH: 100000,
    DISCLAIMER_TEXT: "Simulated Educational Account. Not real money. For market learning purposes only.",

    // Core helper functions
    _loadState(key, defaultValue) {
        const val = localStorage.getItem(`geny_${key}`);
        if (val === null) {
            this._saveState(key, defaultValue);
            return defaultValue;
        }
        try {
            return JSON.parse(val);
        } catch (e) {
            return defaultValue;
        }
    },

    _saveState(key, value) {
        localStorage.setItem(`geny_${key}`, JSON.stringify(value));
    },

    // 1. Session & Auth Management
    getUser() {
        const u = localStorage.getItem('geny_user');
        if (!u) return null;
        try {
            return JSON.parse(u);
        } catch (e) {
            return null;
        }
    },

    setUser(user) {
        if (!user) return null;
        this._saveState('user', user);
        this.initializeWallet();
        return user;
    },

    getUserId() {
        const user = this.getUser();
        if (!user) return 'guest';
        return user.id || (user.email ? user.email.replace(/[^a-zA-Z0-9]/g, '_') : 'guest');
    },

    loginUser(name, email, role = 'USER') {
        const id = `usr_${Date.now()}`;
        const user = { id, name, email: email.toLowerCase().trim(), role, loggedInAt: Date.now() };
        this._saveState('user', user);
        this.initializeWallet();
        return user;
    },

    async registerUser(name, email, password) {
        const e = (email || '').toLowerCase().trim();
        const n = (name || '').trim();
        if (!n || !e || !password) {
            return { success: false, message: 'All fields are required.' };
        }
        if (password.length < 6) {
            return { success: false, message: 'Password must be at least 6 characters.' };
        }

        try {
            const resp = await fetch('/api/v1/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: n, email: e, password })
            });
            const data = await resp.json();
            if (resp.ok && data.success) {
                const user = data.data.user;
                this._saveState('user', user);
                localStorage.setItem('geny_jwt_token', data.data.token);
                this.initializeWallet();
                return { success: true, user };
            } else {
                return { success: false, message: data.error ? data.error.message : 'Registration failed.' };
            }
        } catch(err) {
            // Local fallback if offline
            const users = this._loadState('registered_users', {});
            if (users[e]) {
                return { success: false, message: 'An account with this email already exists.' };
            }
            const newUser = { id: `usr_${Date.now()}`, name: n, email: e, password, role: 'USER', createdAt: Date.now() };
            users[e] = newUser;
            this._saveState('registered_users', users);
            this._saveState('user', { id: newUser.id, name: newUser.name, email: newUser.email, role: 'USER' });
            this.initializeWallet();
            return { success: true, user: newUser };
        }
    },

    async authenticateUser(email, password) {
        const e = (email || '').toLowerCase().trim();
        const p = (password || '').trim();

        if (!e || !p) {
            return { success: false, message: 'Please provide both email and password.' };
        }

        try {
            const resp = await fetch('/api/v1/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: e, password: p })
            });
            const data = await resp.json();
            if (resp.ok && data.success) {
                const user = data.data.user;
                this._saveState('user', user);
                localStorage.setItem('geny_jwt_token', data.data.token);
                this.initializeWallet();
                await this.syncPortfolioWithBackend();
                return { success: true, user };
            } else if (resp.status === 401 || !data.success) {
                return { success: false, message: data.error ? data.error.message : 'Invalid email or password.' };
            }
        } catch(err) {
            console.warn('[GenY State] Backend auth network error, testing local registered credentials:', err.message);
        }

        // Local registered users validation (offline or fallback)
        const users = this._loadState('registered_users', {});
        if (users[e]) {
            if (users[e].password === p) {
                const user = { id: users[e].id || `usr_${e}`, name: users[e].name, email: e, role: users[e].role || 'USER' };
                this._saveState('user', user);
                this.initializeWallet();
                return { success: true, user };
            } else {
                return { success: false, message: 'Invalid email or password.' };
            }
        }

        // Built-in administrative demo accounts
        if (e === 'admin@geny.com' && p === 'Password123!') {
            const user = { id: 'usr_admin_999', name: 'Admin Investor', email: e, role: 'ADMIN' };
            this._saveState('user', user);
            this.initializeWallet();
            return { success: true, user };
        }

        return { success: false, message: 'Invalid email or password.' };
    },

    async syncPortfolioWithBackend() {
        const token = localStorage.getItem('geny_jwt_token');
        if (!token) return null;

        try {
            const resp = await fetch('/api/v1/portfolio', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (resp.ok) {
                const result = await resp.json();
                if (result.success && result.data) {
                    const uid = this.getUserId();
                    if (result.data.cashBalance !== undefined) {
                        this._saveState(`wallet_${uid}`, result.data.cashBalance);
                        this._saveState('wallet', result.data.cashBalance);
                    }
                    if (result.data.holdings) {
                        const clientHoldings = {};
                        for (const [sym, h] of Object.entries(result.data.holdings)) {
                            if (h.quantity > 0) {
                                clientHoldings[sym] = {
                                    symbol: sym,
                                    quantity: h.quantity,
                                    avgBuyPrice: h.averageBuyPrice || h.avgBuyPrice || 0
                                };
                            }
                        }
                        this._saveState(`holdings_${uid}`, clientHoldings);
                        this._saveState('holdings', clientHoldings);
                    }
                    if (Array.isArray(result.data.recentOrders) && result.data.recentOrders.length > 0) {
                        const existing = this._loadState(`transactions_${uid}`, []);
                        const byId = new Map();
                        existing.forEach(t => byId.set(t.id, t));
                        result.data.recentOrders.forEach(o => {
                            if (!byId.has(o.id)) {
                                byId.set(o.id, {
                                    id: o.id,
                                    timestamp: o.timestamp || new Date().toISOString(),
                                    type: o.type,
                                    symbol: o.symbol,
                                    quantity: o.quantity,
                                    price: o.price,
                                    total: o.total || (o.quantity * o.price),
                                    strategy: '5% Risk Engine Managed',
                                    thesis: o.thesis || 'Simulated execution synced from GenY ledger.',
                                    riskRule: '5% Portfolio Cap Enforced',
                                    reflection: o.reflection || null
                                });
                            }
                        });
                        const merged = Array.from(byId.values()).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                        this._saveState(`transactions_${uid}`, merged);
                        this._saveState('transactions', merged);
                    }
                    window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
                    return result.data;
                }
            }
        } catch(err) {
            console.warn('[GenY State] Portfolio sync skipped:', err.message);
        }
        return null;
    },

    executeTradeLocal(symbol, type, quantity, price = null, thesis = '') {
        const sym = symbol.toUpperCase().trim();
        const qty = parseInt(quantity, 10);
        const stock = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getStock(sym) : null;
        const execPrice = price || (stock ? stock.price : 0);
        if (!execPrice || qty <= 0) return { success: false, error: 'Invalid order parameters.' };

        const holdings = this.getHoldings();
        if (type === 'BUY') {
            const totalCost = qty * execPrice;
            if (totalCost > this.getWallet()) return { success: false, error: 'Insufficient virtual cash balance.' };
            this.updateWallet(-totalCost);
            if (!holdings[sym]) holdings[sym] = { symbol: sym, quantity: 0, avgBuyPrice: 0 };
            const prev = holdings[sym];
            const newQty = prev.quantity + qty;
            const newAvg = parseFloat((((prev.quantity * prev.avgBuyPrice) + totalCost) / newQty).toFixed(2));
            holdings[sym] = { symbol: sym, quantity: newQty, avgBuyPrice: newAvg };
            this.saveHoldings(holdings);
            this.addTransaction('BUY', sym, qty, execPrice, '5% Risk Value Entry', thesis);
            return { success: true, data: { symbol: sym, type: 'BUY', quantity: qty, price: execPrice } };
        } else {
            const held = holdings[sym] ? holdings[sym].quantity : 0;
            if (held < qty) return { success: false, error: `Insufficient holdings for ${sym}.` };
            const totalGain = qty * execPrice;
            this.updateWallet(totalGain);
            holdings[sym].quantity -= qty;
            if (holdings[sym].quantity === 0) delete holdings[sym];
            this.saveHoldings(holdings);
            this.addTransaction('SELL', sym, qty, execPrice, 'Profit / Stop Execution', thesis);
            return { success: true, data: { symbol: sym, type: 'SELL', quantity: qty, price: execPrice } };
        }
    },

    async executeBackendTrade(symbol, type, quantity, thesis = '') {
        const token = localStorage.getItem('geny_jwt_token');
        if (!token) {
            return this.executeTradeLocal(symbol, type, quantity, null, thesis);
        }

        try {
            const resp = await fetch('/api/v1/trades', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ symbol, type, quantity, thesis })
            });
            const data = await resp.json();
            if (resp.ok && data.success) {
                await this.syncPortfolioWithBackend();
                this.addXP(25, 'Disciplined Trader');
                return { success: true, data: data.data };
            } else {
                return { success: false, error: data.error ? data.error.message : 'Trade failed.' };
            }
        } catch(err) {
            return this.executeTradeLocal(symbol, type, quantity, null, thesis);
        }
    },

    logoutUser() {
        localStorage.removeItem('geny_user');
        localStorage.removeItem('geny_jwt_token');
        const inPagesDir = window.location.pathname.includes('/pages/');
        window.location.href = inPagesDir ? 'login.html' : 'pages/login.html';
    },

    checkAuth() {
        const user = localStorage.getItem('geny_user');
        const path = window.location.pathname.toLowerCase();
        const filename = path.split('/').pop() || 'index.html';
        const inPagesDir = path.includes('/pages/');
        const authPages = ['login.html', 'register.html', 'forgot-password.html', 'reset-password.html', 'verify-email.html', 'index.html', 'landing.html'];

        if (!user && !authPages.includes(filename)) {
            if (document.documentElement) document.documentElement.style.display = 'none';
            window.location.replace(inPagesDir ? 'login.html' : 'pages/login.html');
            return false;
        }
        return true;
    },

    // 2. Paper Trading Virtual Wallet
    initializeWallet() {
        const uid = this.getUserId();
        const key = `wallet_${uid}`;
        if (localStorage.getItem(`geny_${key}`) === null) {
            this._saveState(key, this.DEFAULT_CASH);
        }
    },

    getWallet() {
        this.initializeWallet();
        const uid = this.getUserId();
        const key = `wallet_${uid}`;
        let val = this._loadState(key, null);
        if (val === null) {
            val = this.DEFAULT_CASH;
            this._saveState(key, val);
        }
        return Number(val);
    },

    updateWallet(amount) {
        const uid = this.getUserId();
        const current = this.getWallet();
        const newVal = Math.max(0, current + amount);
        this._saveState(`wallet_${uid}`, newVal);
        this._saveState('wallet', newVal); // Keep legacy in sync
        window.dispatchEvent(new CustomEvent('geny_wallet_updated'));
        return newVal;
    },

    // 3. Portfolio Holdings
    getHoldings() {
        const uid = this.getUserId();
        const key = `holdings_${uid}`;
        let h = this._loadState(key, null);
        if (h === null) {
            h = {};
            this._saveState(key, h);
        }
        return h;
    },

    saveHoldings(holdings) {
        const uid = this.getUserId();
        this._saveState(`holdings_${uid}`, holdings);
        this._saveState('holdings', holdings);
        window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
    },

    // Calculate dynamic portfolio value with current live prices
    calculateTotalPortfolioValue(livePrices) {
        const wallet = this.getWallet();
        const holdings = this.getHoldings();
        let holdingsValue = 0;
        let totalInvested = 0;

        for (const [symbol, details] of Object.entries(holdings)) {
            if (!details || details.quantity <= 0) continue;
            const quote = (livePrices && livePrices[symbol]) ? livePrices[symbol] : (typeof GenYSimulator !== 'undefined' ? GenYSimulator.getStock(symbol) : null);
            const currentPrice = quote ? quote.price : details.avgBuyPrice;

            holdingsValue += details.quantity * currentPrice;
            totalInvested += details.quantity * details.avgBuyPrice;
        }

        const totalValue = wallet + holdingsValue;
        const netPnL = holdingsValue - totalInvested;
        const pnlPercent = totalInvested > 0 ? (netPnL / totalInvested) * 100 : 0;

        return {
            wallet,
            holdingsValue,
            totalInvested,
            totalValue,
            netPnL,
            pnlPercent,
            fivePercentLimit: totalValue * 0.05
        };
    },

    // 4. Trade Journal & Orders Execution
    getTransactions() {
        const uid = this.getUserId();
        const key = `transactions_${uid}`;
        let txs = this._loadState(key, null);
        if (txs === null) {
            txs = this._loadState('transactions', []);
            this._saveState(key, txs);
        }
        return txs;
    },

    addTransaction(type, symbol, quantity, price, strategy = "Value & Risk Sizing", thesis = "") {
        const uid = this.getUserId();
        const transactions = this.getTransactions();
        const total = quantity * price;
        const tx = {
            id: 'TX-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            timestamp: new Date().toISOString(),
            type, // 'BUY' or 'SELL'
            symbol,
            quantity: parseInt(quantity),
            price: parseFloat(price),
            total,
            strategy: strategy || 'Risk Engine Managed',
            thesis: thesis || 'Applied technical momentum and fundamental valuation principles.',
            riskRule: '5% Portfolio Cap Enforced',
            reflection: null
        };
        transactions.unshift(tx);
        this._saveState(`transactions_${uid}`, transactions);
        this._saveState('transactions', transactions);

        // Add XP reward for executing simulated disciplined trade
        this.addXP(25, 'Disciplined Trader');

        window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
        return tx;
    },

    updateTransactionReflection(txId, reflectionText, followedPlan = true) {
        const uid = this.getUserId();
        const transactions = this.getTransactions();
        const tx = transactions.find(t => t.id === txId);
        if (tx) {
            tx.reflection = {
                text: reflectionText,
                followedPlan: !!followedPlan,
                completedAt: new Date().toISOString()
            };
            this._saveState(`transactions_${uid}`, transactions);
            this._saveState('transactions', transactions);
            this.addXP(15, 'Trade Reviewer');
            window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
            return tx;
        }
        return null;
    },

    // 5. Watchlist & Multi-Category Management
    getWatchlists() {
        const uid = this.getUserId();
        const key = `watchlist_categories_${uid}`;
        let lists = this._loadState(key, null);
        if (!lists) {
            lists = this._loadState('watchlist_categories', {
                'My Watchlist': ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'AAPL'],
                'Long Term': ['RELIANCE', 'HDFCBANK', 'AAPL'],
                'Learning': ['TSLA', 'TATAMOTORS', 'BTCUSD']
            });
            this._saveState(key, lists);
        }
        return lists;
    },

    getWatchlist(category = 'My Watchlist') {
        const lists = this.getWatchlists();
        return lists[category] || ['RELIANCE', 'TCS', 'INFY'];
    },

    toggleWatchlist(symbol, category = 'My Watchlist') {
        const uid = this.getUserId();
        const lists = this.getWatchlists();
        if (!lists[category]) lists[category] = [];
        const idx = lists[category].indexOf(symbol);
        if (idx > -1) {
            lists[category].splice(idx, 1);
        } else {
            lists[category].push(symbol);
        }
        this._saveState(`watchlist_categories_${uid}`, lists);
        this._saveState('watchlist_categories', lists);
        window.dispatchEvent(new CustomEvent('geny_watchlist_updated'));
        return lists[category];
    },

    inWatchlist(symbol, category = 'My Watchlist') {
        const list = this.getWatchlist(category);
        return list.includes(symbol);
    },

    // 6. Price Alerts (Unified across Watchlist & Simulator)
    getAlerts() {
        const uid = this.getUserId();
        const key = `alerts_${uid}`;
        let alerts = this._loadState(key, null);
        if (!alerts) {
            alerts = [
                {
                    id: 'ALT-1',
                    symbol: 'RELIANCE',
                    condition: 'ABOVE',
                    type: 'above',
                    targetPrice: 2850.00,
                    note: 'Breakout above 52W high resistance zone.',
                    active: true,
                    createdAt: Date.now() - 3600000
                },
                {
                    id: 'ALT-2',
                    symbol: 'TCS',
                    condition: 'BELOW',
                    type: 'below',
                    targetPrice: 3850.00,
                    note: 'Dip buy zone near 100 EMA.',
                    active: true,
                    createdAt: Date.now() - 7200000
                }
            ];
            this._saveState(key, alerts);
            this._saveState('alerts', alerts);
        }
        return alerts;
    },

    addAlert(symbol, conditionOrTarget, targetOrType = 'ABOVE', note = '') {
        const uid = this.getUserId();
        const alerts = this.getAlerts();
        let condition = 'ABOVE';
        let targetPrice = 0;

        if (typeof conditionOrTarget === 'string' && (conditionOrTarget.toUpperCase() === 'ABOVE' || conditionOrTarget.toUpperCase() === 'BELOW')) {
            condition = conditionOrTarget.toUpperCase();
            targetPrice = parseFloat(targetOrType);
        } else {
            targetPrice = parseFloat(conditionOrTarget);
            condition = String(targetOrType || 'ABOVE').toUpperCase() === 'BELOW' ? 'BELOW' : 'ABOVE';
        }

        const newAlert = {
            id: 'ALT-' + Date.now(),
            symbol: symbol.toUpperCase().trim(),
            condition,
            type: condition.toLowerCase(),
            targetPrice,
            note: (note || '').trim(),
            active: true,
            createdAt: Date.now()
        };
        alerts.unshift(newAlert);
        this._saveState(`alerts_${uid}`, alerts);
        this._saveState('alerts', alerts);
        window.dispatchEvent(new CustomEvent('geny_alerts_updated'));
        return alerts;
    },

    removeAlert(id) {
        const uid = this.getUserId();
        let alerts = this.getAlerts();
        alerts = alerts.filter(a => a.id !== id);
        this._saveState(`alerts_${uid}`, alerts);
        this._saveState('alerts', alerts);
        window.dispatchEvent(new CustomEvent('geny_alerts_updated'));
        return alerts;
    },

    // 7. Learning Progress, DNA & Gamification
    getChallenges() {
        return this._loadState('challenges_list', [
            {
                id: 'ch-risk-5pct',
                title: '5% Risk Engine Discipline',
                category: 'RISK MANAGEMENT',
                description: 'Execute at least 2 consecutive simulated trades strictly sizing allocation under 5% of total capital.',
                xpReward: 50,
                progress: 2,
                target: 2,
                completed: true,
                claimed: false,
                icon: 'fa-solid fa-shield-halved'
            },
            {
                id: 'ch-valuation-scholar',
                title: 'Fundamental Valuation Scholar',
                category: 'LEARNING ACADEMY',
                description: 'Complete the P/E Ratio & Equity Valuation curriculum quiz with 100% accuracy.',
                xpReward: 60,
                progress: 1,
                target: 1,
                completed: true,
                claimed: true,
                icon: 'fa-solid fa-graduation-cap'
            },
            {
                id: 'ch-diversify-3',
                title: 'Sector Diversification Shield',
                category: 'PORTFOLIO',
                description: 'Hold active positions across at least 3 distinct industry sectors to reduce systemic risk.',
                xpReward: 75,
                progress: 2,
                target: 3,
                completed: false,
                claimed: false,
                icon: 'fa-solid fa-chart-pie'
            },
            {
                id: 'ch-journal-reflection',
                title: 'Reflective Journal Keeper',
                category: 'PSYCHOLOGY',
                description: 'Write a detailed post-trade reflection thesis on any executed trade in your Trade Journal.',
                xpReward: 40,
                progress: 1,
                target: 1,
                completed: true,
                claimed: false,
                icon: 'fa-solid fa-book-journal-whills'
            },
            {
                id: 'ch-screener-hunt',
                title: 'Value Screener Hunter',
                category: 'MARKET DISCOVERY',
                description: 'Use the Stock Screener to isolate equities with P/E < 30 and ROE > 15%, then save one to your Watchlist.',
                xpReward: 50,
                progress: 1,
                target: 1,
                completed: true,
                claimed: false,
                icon: 'fa-solid fa-filter'
            }
        ]);
    },

    claimChallengeXP(challengeId) {
        const challenges = this.getChallenges();
        const ch = challenges.find(c => c.id === challengeId);
        if (ch && ch.completed && !ch.claimed) {
            ch.claimed = true;
            this._saveState('challenges_list', challenges);
            this.addXP(ch.xpReward, `Challenge: ${ch.title}`);
            window.dispatchEvent(new CustomEvent('geny_challenges_updated', { detail: ch }));
            return { success: true, xpEarned: ch.xpReward };
        }
        return { success: false, message: 'Challenge not completed or already claimed.' };
    },

    _getLevelName(level) {
        const names = ['Novice', 'Apprentice', 'Explorer', 'Strategist', 'Risk Sentinel', 'Quant Master'];
        return names[Math.min(names.length - 1, Math.max(0, (level || 1) - 1))];
    },

    getGamification() {
        const g = this._loadState('gamification', {
            xp: 480,
            level: 3,
            streak: 7,
            lastActivityDate: new Date().toISOString().slice(0, 10),
            badges: ['First Trade', '5% Risk Master', 'Quiz Champion', 'Journal Keeper']
        });
        g.level = Math.floor((g.xp || 0) / 200) + 1;
        g.levelName = this._getLevelName(g.level);
        g.streakDays = g.streak || 7;
        return g;
    },

    addXP(points, badgeName = null) {
        const data = this.getGamification();
        data.xp += points;
        data.level = Math.floor(data.xp / 200) + 1;
        data.levelName = this._getLevelName(data.level);
        data.streakDays = data.streak || 7;
        if (badgeName && !data.badges.includes(badgeName)) {
            data.badges.push(badgeName);
            if (typeof GenYSimulator !== 'undefined') {
                GenYSimulator.addNotification(`🏆 Achievement Unlocked: "${badgeName}" (+${points} XP)`, 'success', 'ACHIEVEMENT');
            }
        }
        this._saveState('gamification', data);
        window.dispatchEvent(new CustomEvent('geny_xp_updated', { detail: data }));
        return data;
    },

    // Investor Learning DNA (tracks percentage mastery across 6 pillars)
    getInvestorDNA() {
        return this._loadState('investor_dna', {
            fundamentals: 78,
            technicals: 84,
            riskManagement: 92,
            portfolioManagement: 74,
            marketKnowledge: 80,
            tradingPsychology: 70
        });
    },

    updateInvestorDNA(pillar, scoreDelta) {
        const dna = this.getInvestorDNA();
        if (dna[pillar] !== undefined) {
            dna[pillar] = Math.max(10, Math.min(100, dna[pillar] + scoreDelta));
            this._saveState('investor_dna', dna);
            window.dispatchEvent(new CustomEvent('geny_dna_updated', { detail: dna }));
        }
        return dna;
    },

    // Completed Lessons & Quizzes
    getCompletedLessons() {
        return this._loadState('completed_lessons', [
            'basics-market-intro',
            'basics-order-types',
            'risk-5percent-rule',
            'technicals-rsi',
            'fundamentals-pe-ratio'
        ]);
    },

    markLessonComplete(lessonId, quizScore = 100) {
        const completed = this.getCompletedLessons();
        if (!completed.includes(lessonId)) {
            completed.push(lessonId);
            this._saveState('completed_lessons', completed);
            this.addXP(50, 'Curriculum Explorer');
        }
        window.dispatchEvent(new CustomEvent('geny_learning_updated'));
        return completed;
    },

    // User Settings & Preferences
    getSettings() {
        const s = this._loadState('settings', {
            currency: 'INR', // 'INR' or 'USD'
            defaultMarket: 'NSE', // 'NSE' or 'US'
            riskLimitPercent: 5, // 5%, 7%, 10%
            riskLimitPct: 5,
            riskTolerance: 'Protected (5% Rule)',
            theme: 'light',
            soundAlerts: true,
            pushNotifications: true,
            chartDefaultType: 'candlestick'
        });
        const pct = s.riskLimitPercent || s.riskLimitPct || 5;
        s.riskLimitPercent = pct;
        s.riskLimitPct = pct;
        s.theme = 'light';
        return s;
    },

    saveSettings(settings) {
        const merged = { ...this.getSettings(), ...settings };
        const pct = merged.riskLimitPct || merged.riskLimitPercent || 5;
        merged.riskLimitPercent = pct;
        merged.riskLimitPct = pct;
        merged.theme = 'light';
        this._saveState('settings', merged);
        if (merged.currency) localStorage.setItem('geny_currency', merged.currency);
        window.dispatchEvent(new CustomEvent('geny_settings_updated', { detail: merged }));
    },

    // Watchlist Categories & Target Tracking
    getWatchlistCategories() {
        const uid = this.getUserId();
        return this._loadState(`watchlist_categories_${uid}`, {
            'Core Focus': ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY'],
            'High Growth Tech': ['AAPL', 'NVDA', 'TSLA', 'MSFT'],
            'Breakout Setups': ['TATAMOTORS', 'ICICIBANK'],
            'Defensive / Value': ['ITC', 'LT']
        });
    },

    createWatchlistCategory(categoryName) {
        const uid = this.getUserId();
        const cats = this.getWatchlistCategories();
        const name = (categoryName || '').trim();
        if (!name || cats[name]) return cats;
        cats[name] = [];
        this._saveState(`watchlist_categories_${uid}`, cats);
        this._saveState('watchlist_categories', cats);
        window.dispatchEvent(new CustomEvent('geny_watchlist_updated'));
        return cats;
    },

    getWatchlist() {
        const cats = this.getWatchlistCategories();
        const all = new Set();
        Object.values(cats).forEach(arr => {
            if (Array.isArray(arr)) arr.forEach(sym => all.add(sym));
        });
        return Array.from(all);
    },

    addToWatchlistCategory(category, symbol) {
        const uid = this.getUserId();
        const cats = this.getWatchlistCategories();
        if (!cats[category]) cats[category] = [];
        const sym = symbol.toUpperCase().trim();
        if (!cats[category].includes(sym)) {
            cats[category].push(sym);
            this._saveState(`watchlist_categories_${uid}`, cats);
            this._saveState('watchlist_categories', cats);
            window.dispatchEvent(new CustomEvent('geny_watchlist_updated'));
        }
        return cats;
    },

    removeFromWatchlistCategory(category, symbol) {
        const uid = this.getUserId();
        const cats = this.getWatchlistCategories();
        if (cats[category]) {
            cats[category] = cats[category].filter(s => s !== symbol.toUpperCase().trim());
            this._saveState(`watchlist_categories_${uid}`, cats);
            this._saveState('watchlist_categories', cats);
            window.dispatchEvent(new CustomEvent('geny_watchlist_updated'));
        }
        return cats;
    },

    // Reset everything to pristine initial learning state
    async resetAccountData() {
        const uid = this.getUserId();
        this._saveState(`wallet_${uid}`, this.DEFAULT_CASH);
        this._saveState('wallet', this.DEFAULT_CASH);
        this._saveState(`holdings_${uid}`, {});
        this._saveState('holdings', {});
        this._saveState(`transactions_${uid}`, []);
        this._saveState('transactions', []);
        this._saveState('pending_orders', []);
        this._saveState(`alerts_${uid}`, []);
        this._saveState('alerts', []);
        this._saveState('notifications', []);

        const token = localStorage.getItem('geny_jwt_token');
        if (token) {
            try {
                await fetch('/api/v1/portfolio/reset', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
            } catch (e) {}
        }
        window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
    }
};

// Global Initialization
document.addEventListener('DOMContentLoaded', () => {
    GenYState.checkAuth();
});
