/**
 * GenY MongoDB Connection & Database Manager
 */

const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
    if (isConnected) return mongoose.connection;

    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/geny_db';

    try {
        mongoose.set('strictQuery', false);
        const conn = await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 3000
        });

        isConnected = true;
        console.log(`\x1b[32m✔ MongoDB Connected: ${conn.connection.host}/${conn.connection.name}\x1b[0m`);
        return conn.connection;
    } catch (err) {
        console.log(`\x1b[33m⚡ Standalone MongoDB not detected (${err.message}). Using In-Memory Database Service.\x1b[0m`);
        return null;
    }
}

module.exports = { connectDB, mongoose };
