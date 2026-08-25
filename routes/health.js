/**
 * GenY Health, Readiness, and Prometheus Metrics Exporter
 */

const express = require('express');
const client = require('prom-client');
const { mongoose } = require('../config/db');

const router = express.Router();
const register = new client.Registry();

client.collectDefaultMetrics({ register });

const httpRequestsCounter = new client.Counter({
    name: 'geny_http_requests_total',
    help: 'Total HTTP requests count',
    labelNames: ['method', 'route', 'status']
});
register.registerMetric(httpRequestsCounter);

// Liveness Probe (/healthz)
router.get('/healthz', (req, res) => {
    res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Readiness Probe (/readyz)
router.get('/readyz', (req, res) => {
    const dbState = mongoose.connection.readyState;
    const isReady = dbState === 1 || dbState === 0; // Ready in connected or in-memory mode
    let marketDataStatus = 'ACTIVE';
    try {
        const { isMarketOpen } = require('../services/marketData');
        marketDataStatus = isMarketOpen().status;
    } catch(e) {}

    if (isReady) {
        res.status(200).json({
            status: 'READY',
            database: dbState === 1 ? 'CONNECTED' : 'IN_MEMORY',
            marketDataFeed: marketDataStatus,
            timestamp: new Date().toISOString()
        });
    } else {
        res.status(503).json({ status: 'NOT_READY', database: 'DISCONNECTED' });
    }
});


// Prometheus Metrics Endpoint (/metrics)
router.get('/metrics', async (req, res) => {
    res.setHeader('Content-Type', register.contentType);
    res.send(await register.metrics());
});

module.exports = router;
