/**
 * GenY Database Seed Script
 * Run with: npm run db:seed
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, mongoose } = require('../config/db');
const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const Watchlist = require('../models/Watchlist');

async function seed() {
    console.log('🌱 Seeding GenY Database...');
    await connectDB();

    const hashedPassword = await bcrypt.hash('Password123!', 10);

    const demoUser = {
        id: 'usr_demo_101',
        email: 'yepuri.leela.s.134@kalvium.community',
        name: 'Yepuri Leela S 134',
        password: hashedPassword,
        role: 'PREMIUM_TRADER'
    };

    const adminUser = {
        id: 'usr_admin_999',
        email: 'admin@geny.com',
        name: 'Admin Investor',
        password: hashedPassword,
        role: 'ADMIN'
    };

    if (mongoose.connection.readyState === 1) {
        await User.deleteMany({});
        await Portfolio.deleteMany({});
        await Watchlist.deleteMany({});

        await User.create([demoUser, adminUser]);

        await Portfolio.create([
            {
                userId: demoUser.id,
                cashBalance: 100000.00,
                holdings: {
                    'RELIANCE': { quantity: 10, averageBuyPrice: 2700.00 },
                    'TCS': { quantity: 5, averageBuyPrice: 3900.00 }
                }
            },
            {
                userId: adminUser.id,
                cashBalance: 500000.00,
                holdings: {}
            }
        ]);

        await Watchlist.create([
            { userId: demoUser.id, symbols: ['RELIANCE', 'AAPL', 'NVIDIA', 'HDFCBANK'] },
            { userId: adminUser.id, symbols: ['TSLA', 'BTCUSD'] }
        ]);

        console.log('✅ Database successfully seeded!');
    } else {
        console.log('ℹ In-memory mode active: Seed template ready.');
    }

    process.exit(0);
}

seed().catch(err => {
    console.error('Seed Error:', err);
    process.exit(1);
});
