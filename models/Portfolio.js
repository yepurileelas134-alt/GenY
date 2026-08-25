const mongoose = require('mongoose');

const HoldingSchema = new mongoose.Schema({
    quantity: { type: Number, required: true, min: 0 },
    averageBuyPrice: { type: Number, required: true, min: 0 }
}, { _id: false });

const PortfolioSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true, index: true },
    cashBalance: { type: Number, required: true, default: 100000.00, min: 0 },
    holdings: { type: Map, of: HoldingSchema, default: {} },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.Portfolio || mongoose.model('Portfolio', PortfolioSchema);
