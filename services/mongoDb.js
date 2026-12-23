/**
 * GenY MongoDB & NoSQL Service
 * Implements Concepts:
 * - 47. Aggregation pipelines ($match, $group, $unwind, $project, $sort)
 * - 48. CRUD operations (Create, Read, Update, Delete)
 * - 49. Embedding vs referencing relationships
 * - 50. Indexing for query performance
 * - 51. Schema modeling
 */

class MongoDBService {
    constructor() {
        this.journals = new Map(); // Key: journalId -> Doc
        this.indexes = {
            byUserId: new Map()
        };
        this._seedJournals();
    }

    _seedJournals() {
        const sampleJournal = {
            id: 'jnl_101',
            userId: 'usr_demo_101',
            orderId: 'ord_sample_01',
            symbol: 'RELIANCE',
            thesis: 'Bought after 50 EMA bounce with strict 5% risk engine compliance and 1:2.5 risk-to-reward ratio.',
            emotionalState: 'CALM_DISCIPLINED',
            lessonTags: [
                { tag: 'EMA_BOUNCE', category: 'TECHNICAL' },
                { tag: '5_PERCENT_RULE', category: 'RISK' }
            ],
            aiJudgeScore: 92,
            aiJudgeFeedback: 'Excellent risk preservation. Position size was well within 5% limits.',
            createdAt: new Date().toISOString()
        };
        this.createJournal(sampleJournal);
    }

    // CRUD: Create
    createJournal(data) {
        const id = data.id || `jnl_${Date.now()}`;
        const doc = { ...data, id, createdAt: data.createdAt || new Date().toISOString() };
        this.journals.set(id, doc);

        if (!this.indexes.byUserId.has(doc.userId)) {
            this.indexes.byUserId.set(doc.userId, new Set());
        }
        this.indexes.byUserId.get(doc.userId).add(id);
        return doc;
    }

    // CRUD: Read
    getJournalById(id) {
        return this.journals.get(id) || null;
    }

    getJournalsByUser(userId) {
        const ids = this.indexes.byUserId.get(userId) || new Set();
        return Array.from(ids).map(id => this.journals.get(id)).filter(Boolean);
    }

    // CRUD: Update
    updateJournal(id, updates) {
        const existing = this.journals.get(id);
        if (!existing) return null;
        const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
        this.journals.set(id, updated);
        return updated;
    }

    // CRUD: Delete
    deleteJournal(id) {
        const existing = this.journals.get(id);
        if (!existing) return false;
        if (this.indexes.byUserId.has(existing.userId)) {
            this.indexes.byUserId.get(existing.userId).delete(id);
        }
        return this.journals.delete(id);
    }

    /**
     * MongoDB Aggregation Pipeline Simulator
     * Equivalent to:
     * db.trade_journals.aggregate([
     *   { $match: { userId: userId } },
     *   { $unwind: "$lessonTags" },
     *   { $group: {
     *       _id: "$lessonTags.category",
     *       averageJudgeScore: { $avg: "$aiJudgeScore" },
     *       count: { $sum: 1 },
     *       tagsUsed: { $addToSet: "$lessonTags.tag" }
     *   }},
     *   { $project: {
     *       category: "$_id",
     *       averageJudgeScore: { $round: ["$averageJudgeScore", 1] },
     *       count: 1,
     *       tagsUsed: 1,
     *       _id: 0
     *   }},
     *   { $sort: { count: -1 } }
     * ])
     */
    aggregateJournalMetrics(userId) {
        const userDocs = this.getJournalsByUser(userId);

        // Stage 1: $match
        const matched = userDocs.filter(doc => doc.userId === userId);

        // Stage 2: $unwind "$lessonTags"
        const unwound = [];
        for (const doc of matched) {
            if (Array.isArray(doc.lessonTags) && doc.lessonTags.length > 0) {
                for (const tag of doc.lessonTags) {
                    unwound.push({ ...doc, unwoundTag: tag });
                }
            } else {
                unwound.push({ ...doc, unwoundTag: { category: 'GENERAL', tag: 'GENERAL_DISCIPLINE' } });
            }
        }

        // Stage 3: $group by category
        const groups = {};
        for (const row of unwound) {
            const cat = row.unwoundTag.category || 'OTHER';
            if (!groups[cat]) {
                groups[cat] = {
                    scores: [],
                    count: 0,
                    tagsSet: new Set()
                };
            }
            groups[cat].scores.push(row.aiJudgeScore || 0);
            groups[cat].count++;
            groups[cat].tagsSet.add(row.unwoundTag.tag);
        }

        // Stage 4: $project
        const projected = Object.keys(groups).map(category => {
            const grp = groups[category];
            const avg = grp.scores.reduce((a, b) => a + b, 0) / (grp.scores.length || 1);
            return {
                category,
                averageJudgeScore: parseFloat(avg.toFixed(1)),
                totalLoggedEntries: grp.count,
                tagsUsed: Array.from(grp.tagsSet)
            };
        });

        // Stage 5: $sort by totalLoggedEntries DESC
        projected.sort((a, b) => b.totalLoggedEntries - a.totalLoggedEntries);

        return projected;
    }
}

module.exports = new MongoDBService();
