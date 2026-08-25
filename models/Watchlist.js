const mongoose = require('mongoose');

const WatchlistSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true, index: true },
    symbols: [{ type: String, uppercase: true, trim: true }]
});

module.exports = mongoose.models.Watchlist || mongoose.model('Watchlist', WatchlistSchema);
