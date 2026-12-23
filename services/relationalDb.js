/**
 * GenY Relational Database & SQL Engine
 * Implements Concepts:
 * - 52. Filtering, ordering & grouping (WHERE, ORDER BY, GROUP BY, HAVING)
 * - 53. Indexing for query performance (SQL B-Tree indexes)
 * - 54. Normalization basics (1NF, 2NF, 3NF normalized tables)
 * - 55. ORM usage (Prisma/Sequelize styled query interface)
 * - 56. Relational schema design with PK/FK
 * - 57. SQL JOINs (INNER JOIN, LEFT JOIN)
 * - 58. Transactions (Atomic ACID transaction execution)
 */

class RelationalDatabase {
    constructor() {
        // Normalized 3NF Relational Tables
        this.tables = {
            users: new Map(),        // PK: id
            portfolios: new Map(),   // PK: id, FK: user_id
            stocks: new Map(),       // PK: symbol
            orders: new Map(),       // PK: id, FK: user_id, FK: stock_symbol
            transactions: new Map()  // PK: id, FK: order_id, FK: portfolio_id
        };

        // SQL Performance Indexes
        this.indexes = {
            idx_orders_user_id: new Map(),
            idx_orders_created_at: new Map(),
            idx_stocks_sector: new Map()
        };

        this._initializeSchema();
    }

    _initializeSchema() {
        // Seed Normalized Stocks
        const initialStocks = [
            { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy', price: 2734.80, pe: 28.4 },
            { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'Technology', price: 3912.40, pe: 31.2 },
            { symbol: 'HDFCBANK', name: 'HDFC Bank Limited', sector: 'Banking', price: 1642.10, pe: 19.5 },
            { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 189.30, pe: 32.8 },
            { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', price: 124.50, pe: 64.2 }
        ];

        for (const s of initialStocks) {
            this.tables.stocks.set(s.symbol, s);
            if (!this.indexes.idx_stocks_sector.has(s.sector)) {
                this.indexes.idx_stocks_sector.set(s.sector, new Set());
            }
            this.indexes.idx_stocks_sector.get(s.sector).add(s.symbol);
        }

        // Seed Normalized User & Portfolio
        const user = {
            id: 'usr_demo_101',
            email: 'yepuri.leela.s.134@kalvium.community',
            name: 'Yepuri Leela S 134',
            role: 'PREMIUM_TRADER',
            created_at: new Date().toISOString()
        };
        this.tables.users.set(user.id, user);

        const portfolio = {
            id: 'port_101',
            user_id: user.id, // Foreign Key
            cash_balance: 100000.00,
            currency: 'INR',
            updated_at: new Date().toISOString()
        };
        this.tables.portfolios.set(portfolio.id, portfolio);

        // Seed initial normalized orders for SQL JOIN analytics
        const seedOrders = [
            { id: 'ord_seed_101', user_id: 'usr_demo_101', stock_symbol: 'RELIANCE', quantity: 10, price: 2700.00, type: 'BUY', created_at: new Date(Date.now() - 86400000 * 3).toISOString() },
            { id: 'ord_seed_102', user_id: 'usr_demo_101', stock_symbol: 'TCS', quantity: 5, price: 3900.00, type: 'BUY', created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
            { id: 'ord_seed_103', user_id: 'usr_demo_101', stock_symbol: 'HDFCBANK', quantity: 4, price: 1640.00, type: 'BUY', created_at: new Date(Date.now() - 86400000).toISOString() }
        ];
        for (const o of seedOrders) {
            this.tables.orders.set(o.id, o);
            if (!this.indexes.idx_orders_user_id.has(o.user_id)) {
                this.indexes.idx_orders_user_id.set(o.user_id, new Set());
            }
            this.indexes.idx_orders_user_id.get(o.user_id).add(o.id);
        }

        // Prisma/Sequelize-style ORM Query Layer
        this.orm = {
            stock: {
                findMany: ({ where = {} } = {}) => {
                    const rows = Array.from(this.tables.stocks.values());
                    return where.sector ? rows.filter(r => r.sector === where.sector) : rows;
                }
            },
            portfolio: {
                findUnique: ({ where = {} } = {}) => {
                    for (const p of this.tables.portfolios.values()) {
                        if (p.user_id === where.user_id || p.id === where.id) return p;
                    }
                    return null;
                }
            },
            order: {
                findMany: ({ where = {}, orderBy = 'created_at' } = {}) => {
                    let rows = Array.from(this.tables.orders.values());
                    if (where.user_id) rows = rows.filter(r => r.user_id === where.user_id);
                    return rows.sort((a, b) => new Date(b[orderBy]) - new Date(a[orderBy]));
                }
            }
        };
    }

    /**
     * ACID Transaction Runner
     * Executes atomic multi-table operations with rollback on failure
     */
    async executeTransaction(transactionFn) {
        // Create transactional rollback snapshot
        const snapshot = {
            users: new Map(this.tables.users),
            portfolios: new Map(this.tables.portfolios),
            orders: new Map(this.tables.orders),
            transactions: new Map(this.tables.transactions)
        };

        const txContext = {
            insertOrder: (order) => {
                this.tables.orders.set(order.id, order);
                if (!this.indexes.idx_orders_user_id.has(order.user_id)) {
                    this.indexes.idx_orders_user_id.set(order.user_id, new Set());
                }
                this.indexes.idx_orders_user_id.get(order.user_id).add(order.id);
            },
            updatePortfolioBalance: (portfolioId, newBalance) => {
                if (newBalance < 0) throw new Error('INSUFFICIENT_FUNDS_SQL_CHECK_CONSTRAINT');
                const port = this.tables.portfolios.get(portfolioId);
                if (!port) throw new Error('PORTFOLIO_NOT_FOUND');
                port.cash_balance = newBalance;
                port.updated_at = new Date().toISOString();
            },
            insertTransaction: (txRecord) => {
                this.tables.transactions.set(txRecord.id, txRecord);
            }
        };

        try {
            const result = await transactionFn(txContext);
            return { success: true, result };
        } catch (err) {
            // Rollback to snapshot
            this.tables.users = snapshot.users;
            this.tables.portfolios = snapshot.portfolios;
            this.tables.orders = snapshot.orders;
            this.tables.transactions = snapshot.transactions;
            throw new Error(`TRANSACTION_ROLLED_BACK: ${err.message}`);
        }
    }

    /**
     * SQL Query Simulator with JOIN, WHERE, GROUP BY, HAVING, and ORDER BY
     * Equivalent to:
     * SELECT o.stock_symbol, s.sector, s.name, COUNT(o.id) as trade_count, SUM(o.quantity * o.price) as total_volume
     * FROM orders o
     * INNER JOIN stocks s ON o.stock_symbol = s.symbol
     * WHERE o.user_id = :userId
     * GROUP BY o.stock_symbol, s.sector
     * HAVING total_volume > :minVolume
     * ORDER BY total_volume DESC
     */
    queryOrderAnalytics({ userId, minVolume = 0, orderBy = 'total_volume', direction = 'DESC' }) {
        const orderList = Array.from(this.tables.orders.values());
        
        // 1. Filter (WHERE o.user_id = userId)
        const filtered = orderList.filter(o => o.user_id === userId);

        // 2. INNER JOIN stocks s ON o.stock_symbol = s.symbol
        const joined = filtered.map(order => {
            const stock = this.tables.stocks.get(order.stock_symbol) || { name: 'Unknown', sector: 'Other', price: order.price };
            return {
                ...order,
                stock_name: stock.name,
                sector: stock.sector
            };
        });

        // 3. GROUP BY stock_symbol, sector
        const groups = {};
        for (const row of joined) {
            const key = `${row.stock_symbol}_${row.sector}`;
            if (!groups[key]) {
                groups[key] = {
                    symbol: row.stock_symbol,
                    sector: row.sector,
                    name: row.stock_name,
                    trade_count: 0,
                    total_quantity: 0,
                    total_volume: 0
                };
            }
            groups[key].trade_count++;
            groups[key].total_quantity += row.quantity;
            groups[key].total_volume += (row.quantity * row.price);
        }

        // 4. HAVING total_volume >= minVolume
        let results = Object.values(groups).filter(g => g.total_volume >= minVolume);

        // 5. ORDER BY
        results.sort((a, b) => {
            const factor = direction.toUpperCase() === 'ASC' ? 1 : -1;
            return (a[orderBy] - b[orderBy]) * factor;
        });

        return results;
    }
}

module.exports = new RelationalDatabase();
