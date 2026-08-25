const mongoose = require('mongoose');

const AILogSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    promptTokens: { type: Number, required: true },
    completionTokens: { type: Number, required: true },
    totalTokens: { type: Number, required: true },
    costUsd: { type: Number, required: true },
    isInjectionAttempt: { type: Boolean, default: false, index: true },
    ipAddress: { type: String, default: null },
    timestamp: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.models.AILog || mongoose.model('AILog', AILogSchema);
