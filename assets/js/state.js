// GenY Core State Manager

const GenYState = {
    // Initial constants
    DEFAULT_CASH: 100000,
    
    // Core state loader helper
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

    // Session Management
    getUser() {
        return this._loadState('user', null);
    },

    loginUser(name, email) {
        const user = { name, email, loggedInAt: Date.now() };
        this._saveState('user', user);
        this.initializeWallet();
        return user;
    },

    logoutUser() {
        localStorage.removeItem('geny_user');
        // Keep other logs/watchlist but clear user session
        // Use relative path so it works regardless of port/proxy
        window.location.href = '../pages/login.html';
    },

    checkAuth() {
        const user = this.getUser();
        const path = window.location.pathname;
        const isLoginPage = path.includes('login.html') || !!document.getElementById('gateway-title');

        if (!user && !isLoginPage) {
            if (path.includes('/pages/')) {
                window.location.href = 'login.html';
            } else {
                window.location.href = 'pages/login.html';
            }
        }
    },

    // Virtual Wallet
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
        const newVal = current + amount;
        this._saveState('wallet', newVal);
        return newVal;
    },

    // Portfolio Holdings
    getHoldings() {
        return this._loadState('holdings', {});
    },

    saveHoldings(holdings) {
        this._saveState('holdings', holdings);
    },

    // Transactions log
    getTransactions() {
        return this._loadState('transactions', []);
    },

    addTransaction(type, symbol, quantity, price) {
        const transactions = this.getTransactions();
        const total = quantity * price;
        const tx = {
            id: 'TX-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            timestamp: new Date().toISOString(),
            type, // 'BUY' or 'SELL'
            symbol,
            quantity,
            price,
            total
        };
        transactions.unshift(tx); // Add to beginning
        this._saveState('transactions', transactions);
        return tx;
    },

    // Watchlist Management
    getWatchlist() {
        return this._loadState('watchlist', ['RELIANCE', 'TCS', 'INFOSYS', 'TSLA', 'AAPL']);
    },

    toggleWatchlist(symbol) {
        const list = this.getWatchlist();
        const index = list.indexOf(symbol);
        if (index > -1) {
            list.splice(index, 1);
        } else {
            list.push(symbol);
        }
        this._saveState('watchlist', list);
        return list;
    },

    inWatchlist(symbol) {
        return this.getWatchlist().includes(symbol);
    },

    // Price Alerts
    getAlerts() {
        return this._loadState('alerts', []);
    },

    addAlert(symbol, targetPrice, type) {
        const alerts = this.getAlerts();
        const alert = {
            id: 'ALT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            symbol,
            targetPrice: parseFloat(targetPrice),
            type, // 'above' or 'below'
            active: true,
            createdAt: new Date().toISOString()
        };
        alerts.push(alert);
        this._saveState('alerts', alerts);
        return alert;
    },

    removeAlert(id) {
        const alerts = this.getAlerts();
        const filtered = alerts.filter(a => a.id !== id);
        this._saveState('alerts', filtered);
    },

    // Resetting Game Data
    resetAll() {
        this._saveState('wallet', this.DEFAULT_CASH);
        this._saveState('holdings', {});
        this._saveState('transactions', []);
        this._saveState('alerts', []);
        // Reset Watchlist to defaults
        this._saveState('watchlist', ['RELIANCE', 'TCS', 'INFOSYS', 'TSLA', 'AAPL']);
    },

    // Helper to calculate total portfolio value (requires live simulator prices)
    calculateTotalPortfolioValue(livePrices) {
        const wallet = this.getWallet();
        const holdings = this.getHoldings();
        let holdingsValue = 0;
        
        for (const [symbol, details] of Object.entries(holdings)) {
            const currentPrice = livePrices[symbol] ? livePrices[symbol].price : details.avgBuyPrice;
            holdingsValue += details.quantity * currentPrice;
        }
        
        return {
            wallet,
            holdingsValue,
            totalValue: wallet + holdingsValue
        };
    },

    // Simulated Pending/Limit Orders State
    getPendingOrders() {
        return this._loadState('pending_orders', []);
    },

    savePendingOrders(orders) {
        this._saveState('pending_orders', orders);
    },

    addPendingOrder(type, symbol, quantity, price, limitPrice) {
        const orders = this.getPendingOrders();
        const order = {
            id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            timestamp: new Date().toISOString(),
            type, // 'BUY' or 'SELL'
            symbol,
            quantity: parseInt(quantity),
            price: parseFloat(price), // Current price when order placed
            limitPrice: parseFloat(limitPrice), // Limit execution price
            status: 'PENDING'
        };
        orders.unshift(order);
        this.savePendingOrders(orders);
        return order;
    },

    getCancelledOrders() {
        return this._loadState('cancelled_orders', []);
    },

    saveCancelledOrders(orders) {
        this._saveState('cancelled_orders', orders);
    },

    cancelPendingOrder(orderId) {
        const pending = this.getPendingOrders();
        const orderIndex = pending.findIndex(o => o.id === orderId);
        if (orderIndex > -1) {
            const order = pending[orderIndex];
            order.status = 'CANCELLED';
            order.cancelledAt = new Date().toISOString();
            
            // Remove from pending
            pending.splice(orderIndex, 1);
            this.savePendingOrders(pending);

            // Add to cancelled list
            const cancelled = this.getCancelledOrders();
            cancelled.unshift(order);
            this.saveCancelledOrders(cancelled);
            return order;
        }
        return null;
    },

    // Gamification & XP System
    getGamification() {
        return this._loadState('gamification', {
            xp: 350,
            level: 2,
            streak: 3,
            badges: ['First Trade', 'Risk Guarded', 'Quiz Pioneer']
        });
    },

    addXP(points, badgeName = null) {
        const data = this.getGamification();
        data.xp += points;
        data.level = Math.floor(data.xp / 200) + 1;
        if (badgeName && !data.badges.includes(badgeName)) {
            data.badges.push(badgeName);
        }
        this._saveState('gamification', data);
        window.dispatchEvent(new CustomEvent('geny_xp_updated', { detail: data }));
        return data;
    },

    // Onboarding & AI Learning Path State
    getOnboarding() {
        return this._loadState('onboarding', {
            completed: false,
            level: 'beginner',
            goal: 'basics',
            sectors: ['IT & Tech'],
            style: 'videos',
            learningPath: null
        });
    },

    saveOnboarding(data) {
        // Generate AI Learning Path based on user choices
        const levelName = data.level.charAt(0).toUpperCase() + data.level.slice(1);
        const path = {
            title: `AI Personalized ${levelName} Roadmap`,
            generatedAt: new Date().toISOString(),
            currentWeek: 1,
            weeks: [
                {
                    week: 1,
                    title: "Week 1 — Stock Market Basics & Terminology",
                    desc: "Master equity shares, LTP, market cap, and order types.",
                    status: "in-progress"
                },
                {
                    week: 2,
                    title: "Week 2 — Fundamental Valuation & P/E Ratios",
                    desc: "Analyze balance sheets, earnings reports, and valuation metrics.",
                    status: "locked"
                },
                {
                    week: 3,
                    title: "Week 3 — Technical Analysis & Candlestick Indicators",
                    desc: "Study MACD, RSI, support/resistance levels, and volume.",
                    status: "locked"
                },
                {
                    week: 4,
                    title: "Week 4 — Paper Trading & 5% Risk Engine Mastery",
                    desc: "Execute simulated orders, manage portfolio concentration, and prevent capital drawdown.",
                    status: "locked"
                }
            ]
        };

        data.learningPath = path;
        data.completed = true;
        this._saveState('onboarding', data);
        return data;
    }
};

// Auto check auth on load
document.addEventListener('DOMContentLoaded', () => {
    GenYState.checkAuth();
});
