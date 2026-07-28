// GenY Real-Time Stock Price & Event Simulator

const GenYSimulator = {
    STOCKS: [
        { symbol: 'RELIANCE', name: 'Reliance Industries Ltd.', sector: 'Energy', price: 2450.00, prevClose: 2435.00, high: 2470.00, low: 2420.00, pe: 25.4, eps: 96.4, cap: '16.5T', vol: 0.15 },
        { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT Services', price: 3400.00, prevClose: 3415.00, high: 3450.00, low: 3380.00, pe: 28.1, eps: 121.0, cap: '12.4T', vol: 0.12 },
        { symbol: 'INFOSYS', name: 'Infosys Ltd.', sector: 'IT Services', price: 1420.00, prevClose: 1405.00, high: 1435.00, low: 1390.00, pe: 22.8, eps: 62.3, cap: '5.9T', vol: 0.18 },
        { symbol: 'HDFC', name: 'HDFC Bank Ltd.', sector: 'Financials', price: 1600.00, prevClose: 1610.00, high: 1625.00, low: 1590.00, pe: 18.5, eps: 86.5, cap: '11.8T', vol: 0.11 },
        { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Automotive', price: 220.00, prevClose: 215.50, high: 225.00, low: 212.00, pe: 75.3, eps: 2.92, cap: '$690B', vol: 0.35 },
        { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 175.00, prevClose: 174.20, high: 177.50, low: 173.00, pe: 30.2, eps: 5.89, cap: '$2.7T', vol: 0.14 },
        { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', price: 380.00, prevClose: 377.00, high: 384.00, low: 375.00, pe: 34.6, eps: 11.06, cap: '$2.8T', vol: 0.13 },
        { symbol: 'NVIDIA', name: 'NVIDIA Corp.', sector: 'Technology', price: 450.00, prevClose: 438.00, high: 462.00, low: 435.00, pe: 65.1, eps: 6.91, cap: '$1.1T', vol: 0.42 },
        { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Technology', price: 150.00, prevClose: 151.20, high: 153.00, low: 148.50, pe: 50.8, eps: 2.95, cap: '$1.5T', vol: 0.22 },
        { symbol: 'BTCUSD', name: 'Bitcoin / USD', sector: 'Cryptocurrency', price: 42000.00, prevClose: 41800.00, high: 42800.00, low: 41500.00, pe: 0, eps: 0, cap: '$820B', vol: 0.50 }
    ],

    NEWS_TEMPLATES: [
        { title: "announces Q3 earnings beating consensus by {diff}%.", type: "earnings", sentiment: "positive" },
        { title: "faces regulatory audit over security and operational controls.", type: "regulatory", sentiment: "negative" },
        { title: "launches a state-of-the-art AI-driven operations project.", type: "expansion", sentiment: "positive" },
        { title: "secures a massive multi-million dollar global contract.", type: "deal", sentiment: "positive" },
        { title: "downgraded by leading brokerage firm citing margin pressures.", type: "brokerage", sentiment: "negative" },
        { title: "shares slide on supply chain disruptions and input cost hikes.", type: "supply", sentiment: "negative" }
    ],

    CALENDAR_EVENTS: [
        { date: "Tomorrow", event: "TCS Earnings Announcement", type: "earnings" },
        { date: "Jul 22", event: "RBI Monetary Policy Meeting", type: "policy" },
        { date: "Jul 25", event: "Reliance Board Meeting for Dividend Action", type: "corporate" },
        { date: "Jul 28", event: "US Federal Reserve Interest Rate Decision", type: "macro" },
        { date: "Aug 02", event: "Infosys Q1 Financial Results release", type: "earnings" }
    ],

    initialize() {
        // Load or initialize live prices
        let currentPrices = localStorage.getItem('geny_live_prices');
        if (!currentPrices) {
            currentPrices = {};
            this.STOCKS.forEach(stock => {
                currentPrices[stock.symbol] = {
                    ...stock,
                    history: [stock.price]
                };
            });
            localStorage.setItem('geny_live_prices', JSON.stringify(currentPrices));
        }

        // Initialize News & Calendar
        if (!localStorage.getItem('geny_news')) {
            const initialNews = [
                {
                    id: 'NWS-INITIAL1',
                    timestamp: new Date(Date.now() - 3600000).toISOString(),
                    symbol: 'NVIDIA',
                    title: 'NVIDIA launches next-gen Blackwell chips with advanced AI pipelines.',
                    sentiment: 'positive'
                },
                {
                    id: 'NWS-INITIAL2',
                    timestamp: new Date(Date.now() - 7200000).toISOString(),
                    symbol: 'RELIANCE',
                    title: 'Reliance Industries partners with global green tech firm for hydrogen hub.',
                    sentiment: 'positive'
                },
                {
                    id: 'NWS-INITIAL3',
                    timestamp: new Date(Date.now() - 10800000).toISOString(),
                    symbol: 'TSLA',
                    title: 'Tesla delivery estimates cut by analysts citing global inventory build.',
                    sentiment: 'negative'
                }
            ];
            localStorage.setItem('geny_news', JSON.stringify(initialNews));
        }

        if (!localStorage.getItem('geny_notifications')) {
            localStorage.setItem('geny_notifications', JSON.stringify([]));
        }

        // Start Loop
        this.startSimulation();
    },

    getPrices() {
        return JSON.parse(localStorage.getItem('geny_live_prices') || '{}');
    },

    getNews() {
        return JSON.parse(localStorage.getItem('geny_news') || '[]');
    },

    getNotifications() {
        return JSON.parse(localStorage.getItem('geny_notifications') || '[]');
    },

    addNotification(text, type = 'info', category = null, symbol = null) {
        const notifications = this.getNotifications();
        
        // Auto classify category if omitted
        let cat = category;
        if (!cat) {
            if (text.includes('Target Reached') || text.includes('Threshold Met') || text.includes('ALERT:')) {
                cat = 'PRICE_TARGET';
            } else if (text.includes('BOUGHT') || text.includes('SOLD') || text.includes('ORDER') || text.includes('LIMIT')) {
                cat = 'ORDER_EXECUTION';
            } else if (text.includes('NEWS') || text.includes('News')) {
                cat = 'WATCHED_NEWS';
            } else if (text.includes('Market') || text.includes('MARKET')) {
                cat = 'MARKET_SCHEDULE';
            } else if (text.includes('Economic') || text.includes('RBI') || text.includes('Earnings') || text.includes('Meeting')) {
                cat = 'ECONOMIC_EVENT';
            } else {
                cat = 'PRICE_TARGET';
            }
        }

        const notification = {
            id: 'NOT-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            timestamp: new Date().toISOString(),
            text,
            type, // 'info', 'success', 'danger', 'alert'
            category: cat, // 'PRICE_TARGET', 'ORDER_EXECUTION', 'WATCHED_NEWS', 'MARKET_SCHEDULE', 'ECONOMIC_EVENT'
            symbol,
            read: false
        };
        notifications.unshift(notification);
        if (notifications.length > 50) notifications.pop();
        localStorage.setItem('geny_notifications', JSON.stringify(notifications));
        
        // Dispatch event for instant UI update
        window.dispatchEvent(new CustomEvent('geny_notifications_updated'));
    },

    clearNotifications() {
        localStorage.setItem('geny_notifications', JSON.stringify([]));
        window.dispatchEvent(new CustomEvent('geny_notifications_updated'));
    },

    // Push Trigger Helpers for flowchart testing
    triggerMarketOpenCloseAlert(status = 'OPEN') {
        const text = status === 'OPEN' 
            ? '🔔 Market Schedule: Indian Equity Markets (BSE/NSE) are OPEN for live trading session.'
            : '🔔 Market Schedule: Indian Equity Markets (BSE/NSE) are CLOSED for the session.';
        this.addNotification(text, 'info', 'MARKET_SCHEDULE');
    },

    triggerEconomicEventReminder() {
        const events = this.CALENDAR_EVENTS || [];
        const randomEvt = events[Math.floor(Math.random() * events.length)];
        const text = `📅 Economic Event Reminder: "${randomEvt.event}" scheduled for ${randomEvt.date}.`;
        this.addNotification(text, 'info', 'ECONOMIC_EVENT');
    },

    startSimulation() {
        setInterval(() => {
            const currentPrices = this.getPrices();
            const alerts = JSON.parse(localStorage.getItem('geny_alerts') || '[]');
            let alertsChanged = false;
            const updatedSymbols = [];

            for (const [symbol, stock] of Object.entries(currentPrices)) {
                // Determine fluctuation
                const volFactor = stock.vol || 0.15; // default volatility
                // Random Walk Formula: price = price * (1 + random * volFactor * timeStep)
                const changePercent = (Math.random() - 0.5) * 2 * volFactor * 0.05; // ~ -1.5% to +1.5% max
                const oldPrice = stock.price;
                const newPrice = Math.max(0.1, parseFloat((oldPrice * (1 + changePercent)).toFixed(2)));
                
                stock.price = newPrice;
                stock.high = Math.max(stock.high, newPrice);
                stock.low = Math.min(stock.low, newPrice);
                
                // Track percentage change from prevClose
                stock.change = parseFloat(((newPrice - stock.prevClose) / stock.prevClose * 100).toFixed(2));
                
                // Track history (keep last 30 entries for line chart rendering)
                if (!stock.history) stock.history = [];
                stock.history.push(newPrice);
                if (stock.history.length > 30) {
                    stock.history.shift();
                }

                // Check direction of tick
                stock.tickDirection = newPrice > oldPrice ? 'up' : 'down';
                updatedSymbols.push(symbol);

                // Increment volume simulation
                if (!stock.volume) {
                    stock.volume = Math.floor(Math.random() * 2000000) + 500000;
                }
                stock.volume += Math.floor(Math.random() * 8000) + 1000;

                // Check Alert Triggers (Price Target & % Change Thresholds)
                alerts.forEach(alert => {
                    if (alert.active && alert.symbol === symbol) {
                        let triggered = false;
                        let alertText = '';

                        if (alert.type === 'above' && newPrice >= alert.targetPrice) {
                            triggered = true;
                            alertText = `🎯 Price Target Reached: ${symbol} price went ABOVE target ₹${alert.targetPrice.toFixed(2)} (Current: ₹${newPrice.toFixed(2)})`;
                        } else if (alert.type === 'below' && newPrice <= alert.targetPrice) {
                            triggered = true;
                            alertText = `🎯 Price Target Reached: ${symbol} price went BELOW target ₹${alert.targetPrice.toFixed(2)} (Current: ₹${newPrice.toFixed(2)})`;
                        } else if (alert.type === 'change_above' && stock.change >= alert.targetValue) {
                            triggered = true;
                            alertText = `🎯 % Change Threshold Met: ${symbol} 24h change rose to +${stock.change.toFixed(2)}% (Target: +${alert.targetValue.toFixed(2)}%)`;
                        } else if (alert.type === 'change_below' && stock.change <= alert.targetValue) {
                            triggered = true;
                            alertText = `🎯 % Change Threshold Met: ${symbol} 24h change fell to ${stock.change.toFixed(2)}% (Target: ${alert.targetValue.toFixed(2)}%)`;
                        }

                        if (triggered) {
                            alert.active = false;
                            alertsChanged = true;
                            this.addNotification(alertText, 'alert', 'PRICE_TARGET', symbol);
                        }
                    }
                });
            }

            localStorage.setItem('geny_live_prices', JSON.stringify(currentPrices));
            if (alertsChanged) {
                localStorage.setItem('geny_alerts', JSON.stringify(alerts));
                window.dispatchEvent(new CustomEvent('geny_alerts_updated'));
            }

            // Check and execute simulated Pending Limit Orders
            let pendingOrders = JSON.parse(localStorage.getItem('geny_pending_orders') || '[]');
            if (pendingOrders.length > 0) {
                let pendingChanged = false;
                const completed = JSON.parse(localStorage.getItem('geny_transactions') || '[]');
                const holdings = JSON.parse(localStorage.getItem('geny_holdings') || '{}');
                let wallet = JSON.parse(localStorage.getItem('geny_wallet') || '100000');

                const stillPending = [];
                for (let i = 0; i < pendingOrders.length; i++) {
                    const order = pendingOrders[i];
                    const stock = currentPrices[order.symbol];
                    if (!stock) {
                        stillPending.push(order);
                        continue;
                    }
                    const currentPrice = stock.price;
                    let triggerExecution = false;

                    if (order.type === 'BUY' && currentPrice <= order.limitPrice) {
                        triggerExecution = true;
                    } else if (order.type === 'SELL' && currentPrice >= order.limitPrice) {
                        triggerExecution = true;
                    }

                    if (triggerExecution) {
                        pendingChanged = true;
                        order.status = 'COMPLETED';
                        order.executedAt = new Date().toISOString();
                        order.executedPrice = currentPrice;
                        
                        const totalCost = order.quantity * currentPrice;
                        if (order.type === 'BUY') {
                            if (totalCost <= wallet) {
                                wallet -= totalCost;
                                if (!holdings[order.symbol]) {
                                    holdings[order.symbol] = { symbol: order.symbol, quantity: 0, avgBuyPrice: 0 };
                                }
                                const oldHoldings = holdings[order.symbol];
                                const newQty = oldHoldings.quantity + order.quantity;
                                const newAvg = parseFloat((((oldHoldings.quantity * oldHoldings.avgBuyPrice) + totalCost) / newQty).toFixed(2));
                                holdings[order.symbol] = {
                                    symbol: order.symbol,
                                    quantity: newQty,
                                    avgBuyPrice: newAvg
                                };
                                order.price = currentPrice;
                                order.total = totalCost;
                                completed.unshift(order);
                                this.addNotification(`⚡ ORDER EXECUTED: Bought ${order.quantity} shares of ${order.symbol} at ₹${currentPrice.toFixed(2)} (Limit Target: ₹${order.limitPrice.toFixed(2)})`, 'success', 'ORDER_EXECUTION', order.symbol);
                            } else {
                                order.status = 'CANCELLED';
                                order.reason = 'Insufficient funds at execution time';
                                order.cancelledAt = new Date().toISOString();
                                const cancelled = JSON.parse(localStorage.getItem('geny_cancelled_orders') || '[]');
                                cancelled.unshift(order);
                                localStorage.setItem('geny_cancelled_orders', JSON.stringify(cancelled));
                                this.addNotification(`❌ ORDER CANCELLED: Insufficient cash to execute limit order for ${order.symbol}`, 'danger', 'ORDER_EXECUTION', order.symbol);
                            }
                        } else {
                            const held = holdings[order.symbol];
                            if (held && held.quantity >= order.quantity) {
                                wallet += totalCost;
                                held.quantity -= order.quantity;
                                if (held.quantity === 0) {
                                    delete holdings[order.symbol];
                                }
                                order.price = currentPrice;
                                order.total = totalCost;
                                completed.unshift(order);
                                this.addNotification(`⚡ ORDER EXECUTED: Sold ${order.quantity} shares of ${order.symbol} at ₹${currentPrice.toFixed(2)} (Limit Target: ₹${order.limitPrice.toFixed(2)})`, 'success', 'ORDER_EXECUTION', order.symbol);
                            } else {
                                order.status = 'CANCELLED';
                                order.reason = 'Insufficient holdings at execution time';
                                order.cancelledAt = new Date().toISOString();
                                const cancelled = JSON.parse(localStorage.getItem('geny_cancelled_orders') || '[]');
                                cancelled.unshift(order);
                                localStorage.setItem('geny_cancelled_orders', JSON.stringify(cancelled));
                                this.addNotification(`❌ ORDER CANCELLED: Insufficient shares owned to execute order for ${order.symbol}`, 'danger', 'ORDER_EXECUTION', order.symbol);
                            }
                        }
                    } else {
                        stillPending.push(order);
                    }
                }

                if (pendingChanged) {
                    localStorage.setItem('geny_pending_orders', JSON.stringify(stillPending));
                    localStorage.setItem('geny_transactions', JSON.stringify(completed));
                    localStorage.setItem('geny_holdings', JSON.stringify(holdings));
                    localStorage.setItem('geny_wallet', JSON.stringify(wallet));
                    
                    window.dispatchEvent(new CustomEvent('geny_pending_orders_updated'));
                    window.dispatchEvent(new CustomEvent('geny_wallet_updated'));
                    window.dispatchEvent(new CustomEvent('geny_portfolio_updated'));
                }
            }

            // Dispatch custom pricing event
            window.dispatchEvent(new CustomEvent('geny_prices_updated', { detail: { currentPrices, updatedSymbols } }));

            // Periodically create news (1.5% chance per tick)
            if (Math.random() < 0.015) {
                this.generateRandomNews();
            }

        }, 2500);
    },

    generateRandomNews() {
        const prices = this.getPrices();
        const symbols = Object.keys(prices);
        const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
        const template = this.NEWS_TEMPLATES[Math.floor(Math.random() * this.NEWS_TEMPLATES.length)];
        
        const diff = (Math.random() * 8 + 1).toFixed(1);
        const titleText = `${randomSymbol} ${template.title.replace('{diff}', diff)}`;
        
        const newsList = this.getNews();
        const newNews = {
            id: 'NWS-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            timestamp: new Date().toISOString(),
            symbol: randomSymbol,
            title: titleText,
            sentiment: template.sentiment
        };
        newsList.unshift(newNews);
        if (newsList.length > 50) newsList.pop(); // keep last 50 news items
        localStorage.setItem('geny_news', JSON.stringify(newsList));
        
        // Add a notification about watched news
        const watchlist = JSON.parse(localStorage.getItem('geny_watchlist') || '[]');
        if (watchlist.includes(randomSymbol)) {
            this.addNotification(`📰 WATCHED STOCK NEWS: ${titleText}`, 'info', 'WATCHED_NEWS', randomSymbol);
        } else {
            this.addNotification(`📰 NEWS: ${titleText}`, 'info', 'WATCHED_NEWS', randomSymbol);
        }
        window.dispatchEvent(new CustomEvent('geny_news_updated'));
    }
};

// Initialize the simulator
GenYSimulator.initialize();
