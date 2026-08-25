const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['USER', 'PREMIUM_TRADER', 'ADMIN'], default: 'USER', index: true },
    avatar: { type: String, default: null },
    tokenQuotaDaily: { type: Number, default: 5000 },
    createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.models.User || mongoose.model('User', UserSchema);
