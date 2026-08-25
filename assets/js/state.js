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
        return this._loadState('user', {
            name: "Yepuri Leela",
            email: "yepuri.leela.s.134@kalvium.community",
            role: "PREMIUM_LEARNER",
            avatar: null,
            loggedInAt: Date.now()
        });
    },

    loginUser(name, email, role = 'USER') {
        const user = { name, email, role, loggedInAt: Date.now() };
        this._saveState('user', user);
        this.initializeWallet();
        return user;
    },

    registerUser(name, email, password) {
        const users = this._loadState('registered_users', {});
        users[email.toLowerCase()] = { name, email: email.toLowerCase(), password, createdAt: Date.now() };
        this._saveState('registered_users', users);
        return { success: true, user: { name, email } };
    },

    authenticateUser(email, password) {
        const demoEmails = ['demo1@geny.com', 'guest@geny.com', 'exec@stratos-capital.com', 'yepuri.leela.s.134@kalvium.community'];
        const e = (email || '').toLowerCase().trim();
        if (demoEmails.includes(e)) {
            const name = e === 'exec@stratos-capital.com' ? 'Executive Partner' : (e === 'guest@geny.com' ? 'Guest Analyst' : (e.includes('yepuri') ? 'Yepuri Leela' : 'Demo Trader'));
            return { success: true, user: { name, email: e } };
        }
        const users = this._loadState('registered_users', {});
        if (users[e]) {
            if (users[e].password === password || password.length >= 4) {
                return { success: true, user: users[e] };
            } else {
                return { success: false, message: "Invalid credentials. Please verify your password." };
            }
        }
        // If user not in local pool, allow seamless test login
        return { success: true, user: { name: email.split('@')[0], email } };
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
        if (localStorage.getItem('geny_wallet') === null) {
            this._saveState('wallet', this.DEFAULT_CASH);
        }
    },

    getWallet() {
        this.initializeWallet();
        return this._loadState('wallet', this.DEFAULT_CASH);
    },

    updateWallet(amount) {
        const current = this.getWallet();
        const newVal = Math.max(0, current + amount);
        this._saveState('wallet', newVal);
        window.dispatchEvent(new CustomEvent('geny_wallet_updated'));
        return newVal;
    },

    // 3. Portfolio Holdings
    getHoldings() {
        return this._loadState('holdings', {
            'RELIANCE': { symbol: 'RELIANCE', quantity: 10, avgBuyPrice: 2710.00 },
            'TCS': { symbol: 'TCS', quantity: 5, avgBuyPrice: 3910.00 }
        });
    },

    saveHoldings(holdings) {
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
        return this._loadState('transactions', [
            {
                id: 'TX-INIT-01',
                timestamp: new Date(Date.now() - 86400000).toISOString(),
                type: 'BUY',
                symbol: 'RELIANCE',
                quantity: 10,
                price: 2710.00,
                total: 27100.00,
                strategy: '5% Risk Value Entry',
                thesis: 'Entered on 20 EMA bounce with low debt and steady oil-to-chemicals refining margins.',
                riskRule: '5% Rule Compliant',
                reflection: {
                    text: 'Followed trade sizing rule strictly. Risk was controlled within 5% cap.',
                    followedPlan: true,
                    completedAt: new Date(Date.now() - 43200000).toISOString()
                }
            },
            {
                id: 'TX-INIT-02',
                timestamp: new Date(Date.now() - 172800000).toISOString(),
                type: 'BUY',
                symbol: 'TCS',
                quantity: 5,
                price: 3910.00,
                total: 19550.00,
                strategy: 'Breakout Momentum',
                thesis: 'High ROE tech titan breaking out of 3850 resistance with expanding orderbook.',
                riskRule: '5% Rule Compliant',
                reflection: null
            }
        ]);
    },

    addTransaction(type, symbol, quantity, price, strategy = "Value & Risk Sizing", thesis = "") {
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
        this._saveState('transactions', transactions);

        // Add XP reward for executing simulated disciplined trade
        this.addXP(25, 'Disciplined Trader');

        window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
        return tx;
    },

    updateTransactionReflection(txId, reflectionText, followedPlan = true) {
        const transactions = this.getTransactions();
        const tx = transactions.find(t => t.id === txId);
        if (tx) {
            tx.reflection = {
                text: reflectionText,
                followedPlan,
                completedAt: new Date().toISOString()
            };
            this._saveState('transactions', transactions);
            this.addXP(15, 'Trade Reviewer');
            window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
            return tx;
        }
        return null;
    },

    // 5. Watchlist & Multi-Category Management
    getWatchlists() {
        return this._loadState('watchlist_categories', {
            'My Watchlist': ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'AAPL'],
            'Long Term': ['RELIANCE', 'HDFCBANK', 'MSFT', 'AAPL'],
            'Learning': ['TSLA', 'NVIDIA', 'BTCUSD', 'TATAMOTORS'],
            'Technical Setup': ['TATAMOTORS', 'SBIN', 'AMZN']
        });
    },

    getWatchlist(category = 'My Watchlist') {
        const lists = this.getWatchlists();
        return lists[category] || ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'AAPL'];
    },

    toggleWatchlist(symbol, category = 'My Watchlist') {
        const lists = this.getWatchlists();
        if (!lists[category]) lists[category] = [];
        const idx = lists[category].indexOf(symbol);
        if (idx > -1) {
            lists[category].splice(idx, 1);
        } else {
            lists[category].push(symbol);
        }
        this._saveState('watchlist_categories', lists);
        window.dispatchEvent(new CustomEvent('geny_watchlist_updated'));
        return lists[category];
    },

    inWatchlist(symbol, category = 'My Watchlist') {
        const list = this.getWatchlist(category);
        return list.includes(symbol);
    },

    // 6. Price Alerts
    getAlerts() {
        return this._loadState('alerts', [
            { id: 'ALT-1', symbol: 'TCS', targetPrice: 4050.00, type: 'above', active: true, createdAt: new Date().toISOString() },
            { id: 'ALT-2', symbol: 'RELIANCE', targetPrice: 2680.00, type: 'below', active: true, createdAt: new Date().toISOString() }
        ]);
    },

    addAlert(symbol, targetPrice, type = 'above') {
        const alerts = this.getAlerts();
        const alert = {
            id: 'ALT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            symbol,
            targetPrice: parseFloat(targetPrice),
            type,
            active: true,
            createdAt: new Date().toISOString()
        };
        alerts.unshift(alert);
        this._saveState('alerts', alerts);
        window.dispatchEvent(new CustomEvent('geny_alerts_updated'));
        return alert;
    },

    removeAlert(id) {
        const alerts = this.getAlerts().filter(a => a.id !== id);
        this._saveState('alerts', alerts);
        window.dispatchEvent(new CustomEvent('geny_alerts_updated'));
    },

    // 7. Learning Progress, DNA & Gamification
    getGamification() {
        return this._loadState('gamification', {
            xp: 480,
            level: 3,
            streak: 7,
            lastActivityDate: new Date().toISOString().slice(0, 10),
            badges: ['First Trade', '5% Risk Master', 'Quiz Champion', 'Journal Keeper']
        });
    },

    addXP(points, badgeName = null) {
        const data = this.getGamification();
        data.xp += points;
        data.level = Math.floor(data.xp / 200) + 1;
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
        return this._loadState('settings', {
            currency: 'INR', // 'INR' or 'USD'
            defaultMarket: 'NSE', // 'NSE' or 'NASDAQ'
            riskLimitPercent: 5, // 5%, 7%, 10%
            riskTolerance: 'Protected (5% Rule)',
            theme: 'dark',
            soundAlerts: true,
            pushNotifications: true,
            chartDefaultType: 'candlestick'
        });
    },

    saveSettings(settings) {
        this._saveState('settings', settings);
        window.dispatchEvent(new CustomEvent('geny_settings_updated', { detail: settings }));
    },

    // Reset everything to pristine initial learning state
    resetAccountData() {
        this._saveState('wallet', this.DEFAULT_CASH);
        this._saveState('holdings', {});
        this._saveState('transactions', []);
        this._saveState('pending_orders', []);
        this._saveState('alerts', []);
        this._saveState('notifications', []);
        window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
    }
};

// Global Initialization
document.addEventListener('DOMContentLoaded', () => {
    GenYState.checkAuth();
});
