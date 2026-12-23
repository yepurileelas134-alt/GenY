# GenY — Database Design & Architectural Specifications
## Dual-Store Architecture: Relational SQL Engine & MongoDB Document Store

---

## 1. Architectural Justification: The Dual-Store Paradigm

A central engineering principle of GenY is **strict separation of concerns in the data tier**:

1. **Relational Engine (PostgreSQL / SQL)**:
   - **Responsibility**: Financial ledger integrity, cash balances, position accounting, and simulated order execution.
   - **Why SQL?** Financial transactions require **ACID compliance** (Atomicity, Consistency, Isolation, Durability). Account balances must never be allowed to enter a negative state due to race conditions. Referential integrity between `users`, `portfolios`, `stocks`, and `orders` must be enforced at the database level via Foreign Key constraints.

2. **Document Engine (MongoDB / NoSQL)**:
   - **Responsibility**: Polymorphic educational data, behavioral trade journals, emotional annotations, dynamic quiz results, and AI audit logs.
   - **Why NoSQL?** Trade reflection journals have flexible schema requirements (e.g., varying emotional tags, AI judge feedback, thesis notes). Using document-based storage allows embedding 1-to-few bounded subdocuments (`lessonTags`) while maintaining horizontal scalability and enabling rich multi-stage aggregation pipelines (`$match`, `$unwind`, `$group`, `$project`, `$sort`).

---

## 2. Relational Schema Design (3NF Normalized)

The relational schema in `services/relationalDb.js` decomposes financial data into Third Normal Form (3NF) to eliminate transitive dependencies and update anomalies.

### 2.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--|| PORTFOLIOS : owns
    USERS ||--o{ ORDERS : places
    STOCKS ||--o{ ORDERS : referenced_in
    ORDERS ||--|| TRANSACTIONS : executes

    USERS {
        string id PK
        string email UK
        string name
        string role
        timestamp created_at
    }

    PORTFOLIOS {
        string id PK
        string user_id FK
        float cash_balance
        string currency
        timestamp updated_at
    }

    STOCKS {
        string symbol PK
        string name
        string sector
        float price
        float pe
    }

    ORDERS {
        string id PK
        string user_id FK
        string stock_symbol FK
        string type
        int quantity
        float price
        timestamp created_at
    }

    TRANSACTIONS {
        string id PK
        string order_id FK
        string portfolio_id FK
        float amount
        timestamp timestamp
    }
```

### 2.2 Normalization Proof
- **First Normal Form (1NF)**: Every table has a primary key (`id` or `symbol`). All attributes are atomic scalars (no repeating groups, no comma-separated arrays).
- **Second Normal Form (2NF)**: All non-key attributes are fully functionally dependent on the entire primary key. There are no partial key dependencies.
- **Third Normal Form (3NF)**: No non-key attribute depends transitively on the primary key. For example, stock sector and company name are stored in `stocks`, not duplicated inside the `orders` table.

### 2.3 SQL Indexes
In `services/relationalDb.js`, performance indexes accelerate critical query paths:
- `idx_orders_user_id`: B-Tree index on `orders(user_id)` for O(1) retrieval of a user's order history.
- `idx_stocks_sector`: B-Tree index on `stocks(sector)` for sector-based filtering and concentration analysis.
- `idx_orders_created_at`: Chronological index on `orders(created_at)` for timeline sorting.

### 2.4 SQL Joins, Filtering, Grouping & Ordering
The relational engine exposes an analytical endpoint (`GET /api/v1/sql/order-analytics`) that executes the equivalent of:

```sql
SELECT 
    o.stock_symbol,
    s.sector,
    s.name AS stock_name,
    COUNT(o.id) AS trade_count,
    SUM(o.quantity) AS total_quantity,
    SUM(o.quantity * o.price) AS total_volume
FROM orders o
INNER JOIN stocks s ON o.stock_symbol = s.symbol
WHERE o.user_id = :userId
GROUP BY o.stock_symbol, s.sector
HAVING total_volume >= :minVolume
ORDER BY total_volume DESC;
```

**Implementation in `services/relationalDb.js` (`queryOrderAnalytics`)**:
1. **Filter (`WHERE`)**: Filters orders matching `order.user_id === userId`.
2. **`INNER JOIN`**: Enriches each order record by looking up `stocks.get(order.stock_symbol)`.
3. **`GROUP BY`**: Accumulates order records keyed by `${stock_symbol}_${sector}`.
4. **`HAVING`**: Filters grouped results where `total_volume >= minVolume`.
5. **`ORDER BY`**: Sorts output descending by `total_volume`.

### 2.5 Database Transactions (ACID Atomicity)
Simulated trading orders must be atomic. If a debit succeeds but an order insertion fails, the system must rollback automatically.

```javascript
// Relational Database Transaction in services/relationalDb.js
await relationalDb.executeTransaction(async (tx) => {
    const newCash = portfolio.cashBalance - totalTradeValue;
    // Constraint check: balance cannot be negative
    tx.updatePortfolioBalance('port_101', newCash);
    tx.insertOrder({
        id: `ord_${Date.now()}`,
        user_id: req.user.userId,
        stock_symbol: sym,
        quantity: qty,
        price: quote.price,
        type: 'BUY',
        created_at: new Date().toISOString()
    });
});
```

If `newCash < 0`, the transaction throws `INSUFFICIENT_FUNDS_SQL_CHECK_CONSTRAINT`. The transaction wrapper immediately restores the pre-transaction table snapshots, guaranteeing **zero corrupted state**.

---

## 3. MongoDB / NoSQL Schema Modeling

The document tier (`models/` and `services/mongoDb.js`) handles semi-structured educational records.

### 3.1 Mongoose Schemas & Embedding vs. Referencing

#### A. Trade Journal Schema (`models/TradeJournal.js`)
Demonstrates both **Embedded** and **Referenced** relationships:

```javascript
const mongoose = require('mongoose');

// Embedded Reflection Schema (1-to-Few Bounded Relationship)
const LessonTagSchema = new mongoose.Schema({
    tag: { type: String, required: true },
    category: { type: String, enum: ['TECHNICAL', 'FUNDAMENTAL', 'PSYCHOLOGY', 'RISK'], required: true }
}, { _id: false });

const TradeJournalSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },   // Referenced Foreign Key (User)
    orderId: { type: String, required: true, index: true },  // Referenced Foreign Key (Order)
    symbol: { type: String, required: true, uppercase: true, index: true },
    thesis: { type: String, required: true, minlength: 10 },
    emotionalState: { 
        type: String, 
        enum: ['CALM_DISCIPLINED', 'ANXIOUS_FOMO', 'OVERCONFIDENT', 'REVENGE_TRADING'], 
        default: 'CALM_DISCIPLINED' 
    },
    lessonTags: [LessonTagSchema], // Embedded subdocument array
    aiJudgeScore: { type: Number, min: 0, max: 100, default: 85 },
    aiJudgeFeedback: { type: String, default: 'Disciplined entry following 5% risk rule.' },
    createdAt: { type: Date, default: Date.now, index: true }
});

// Compound Index for fast user timeline querying
TradeJournalSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('TradeJournal', TradeJournalSchema);
```

#### Why Embedded vs. Referenced?
- **Embedded (`lessonTags`)**: Lesson tags (e.g., `{ tag: '5_PERCENT_RULE', category: 'RISK' }`) are bounded (1 to 5 tags per trade). They are always retrieved and displayed with the journal entry. Embedding eliminates expensive joins and ensures atomic document writes.
- **Referenced (`userId`, `orderId`)**: Users and Orders have independent lifecycles. Embedding orders inside users would cause unbounded document growth beyond MongoDB's 16MB document limit.

---

### 3.2 MongoDB 5-Stage Aggregation Pipeline

The endpoint `GET /api/v1/journal/analytics` executes a 5-stage aggregation pipeline that calculates a trader's discipline scores grouped by psychological and technical categories:

```javascript
db.trade_journals.aggregate([
    // Stage 1: $match — Filter journals belonging to authenticated user
    { $match: { userId: "usr_demo_101" } },

    // Stage 2: $unwind — Deconstruct embedded lessonTags array into individual documents
    { $unwind: "$lessonTags" },

    // Stage 3: $group — Group by tag category and compute average AI Judge score
    { $group: {
        _id: "$lessonTags.category",
        averageJudgeScore: { $avg: "$aiJudgeScore" },
        count: { $sum: 1 },
        tagsUsed: { $addToSet: "$lessonTags.tag" }
    }},

    // Stage 4: $project — Shape output fields cleanly
    { $project: {
        category: "$_id",
        averageJudgeScore: { $round: ["$averageJudgeScore", 1] },
        totalLoggedEntries: "$count",
        tagsUsed: 1,
        _id: 0
    }},

    // Stage 5: $sort — Sort categories by total logged entries descending
    { $sort: { totalLoggedEntries: -1 } }
]);
```

**Output Example**:
```json
{
  "success": true,
  "data": [
    {
      "category": "RISK",
      "averageJudgeScore": 92.0,
      "totalLoggedEntries": 4,
      "tagsUsed": ["5_PERCENT_RULE", "STOP_LOSS_DISCIPLINE"]
    },
    {
      "category": "TECHNICAL",
      "averageJudgeScore": 88.5,
      "totalLoggedEntries": 3,
      "tagsUsed": ["EMA_BOUNCE", "MACD_CROSSOVER"]
    }
  ]
}
```

---

### 3.3 MongoDB CRUD Operations Mapping

| Operation | HTTP Verb | Route | Implementation Method |
|---|---|---|---|
| **Create** | `POST` | `/api/v1/journal` | `mongoDb.createJournal(data)` |
| **Read** | `GET` | `/api/v1/journal` | `mongoDb.getJournalsByUser(userId)` |
| **Update** | `PUT` | `/api/v1/journal/:id` | `mongoDb.updateJournal(id, updates)` |
| **Delete** | `DELETE` | `/api/v1/journal/:id` | `mongoDb.deleteJournal(id)` |
