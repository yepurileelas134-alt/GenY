const mongoose = require('mongoose');

// Embedded Reflection Schema (Embedding relationship)
const LessonTagSchema = new mongoose.Schema({
    tag: { type: String, required: true },
    category: { type: String, enum: ['TECHNICAL', 'FUNDAMENTAL', 'PSYCHOLOGY', 'RISK'], required: true }
}, { _id: false });

const TradeJournalSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true }, // Referencing relationship
    orderId: { type: String, required: true, index: true }, // Referencing relationship
    symbol: { type: String, required: true, uppercase: true, index: true },
    thesis: { type: String, required: true, minlength: 10 },
    emotionalState: { type: String, enum: ['CALM_DISCIPLINED', 'ANXIOUS_FOMO', 'OVERCONFIDENT', 'REVENGE_TRADING'], default: 'CALM_DISCIPLINED' },
    lessonTags: [LessonTagSchema], // Embedded subdocument array
    aiJudgeScore: { type: Number, min: 0, max: 100, default: 85 },
    aiJudgeFeedback: { type: String, default: 'Disciplined entry following 5% risk rule.' },
    createdAt: { type: Date, default: Date.now, index: true }
});

// Compound Index for fast user timeline querying
TradeJournalSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.models.TradeJournal || mongoose.model('TradeJournal', TradeJournalSchema);
