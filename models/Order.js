const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    symbol: { type: String, required: true, index: true },
    type: { type: String, enum: ['BUY', 'SELL'], required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    realizedPnL: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now, index: true }
});

// Compound index for fast queries on userId + symbol
OrderSchema.index({ userId: 1, symbol: 1, timestamp: -1 });

module.exports = mongoose.models.Order || mongoose.model('Order', OrderSchema);
