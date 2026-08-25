/**
 * GenY Structured Pino Logger & Request ID Correlation
 */

const pino = require('pino');
const pinoHttp = require('pino-http');

const logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    base: { env: process.env.NODE_ENV || 'development' }
});

const httpLogger = pinoHttp({
    logger,
    genReqId: function (req) {
        return req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    }
});

module.exports = { logger, httpLogger };
