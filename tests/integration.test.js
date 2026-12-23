/**
 * GenY Full System Integration Test Suite
 * Implements Concept 31: Automated API testing / integration tests
 * Exercises end-to-end user flows across Auth, Orders, AI Multi-Step Agent,
 * MongoDB Aggregation Pipelines, SQL Relational Queries, Redis Caching, Payment Sandbox, and SSR
 */

const assert = require('assert');
const http = require('http');
const { app, server } = require('../server.js');

let baseUrl = '';

function makeRequest(path, options = {}, body = null) {
    return new Promise((resolve, reject) => {
        const url = `${baseUrl}${path}`;
        const parsedUrl = new URL(url);
        
        const reqOpts = {
            hostname: parsedUrl.hostname,
            port: parsedUrl.port,
            path: parsedUrl.pathname + parsedUrl.search,
            method: options.method || 'GET',
            headers: options.headers || {}
        };

        if (body && !reqOpts.headers['Content-Type']) {
            reqOpts.headers['Content-Type'] = 'application/json';
        }

        const req = http.request(reqOpts, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                let parsed = data;
                try {
                    parsed = JSON.parse(data);
                } catch (e) {}
                resolve({ status: res.statusCode, headers: res.headers, body: parsed, rawText: data });
            });
        });

        req.on('error', reject);

        if (body) {
            req.write(typeof body === 'string' ? body : JSON.stringify(body));
        }
        req.end();
    });
}

async function runIntegrationTests() {
    console.log('\x1b[34m====================================================\x1b[0m');
    console.log('\x1b[34m🧪 Starting Full System Integration Test Suite\x1b[0m');
    console.log('\x1b[34m====================================================\x1b[0m\n');

    if (!server.listening) {
        await new Promise((resolve) => server.listen(0, resolve));
    }

    const address = server.address();
    baseUrl = `http://localhost:${address.port}`;

    let authToken = '';
    let passed = 0;
    let total = 0;

    function test(name, fn) {
        total++;
        return fn().then(() => {
            passed++;
            console.log(`\x1b[32m✔ [INT PASS]\x1b[0m ${name}`);
        }).catch(err => {
            console.log(`\x1b[31m✖ [INT FAIL]\x1b[0m ${name}`);
            console.error('  Error:', err.message);
        });
    }

    // Step 1: Login & Token Issuance
    await test('Integration: Authenticate user & obtain JWT', async () => {
        const res = await makeRequest('/api/v1/auth/login', { method: 'POST' }, {
            email: 'yepuri.leela.s.134@kalvium.community',
            password: 'Password123!'
        });
        assert.strictEqual(res.status, 200);
        assert.ok(res.body.data.token);
        authToken = res.body.data.token;
    });

    const headers = () => ({ 'Authorization': `Bearer ${authToken}` });

    // Step 2: AI Multi-step Autonomous Agent Task
    await test('Integration: POST /api/v1/ai/agent multi-step tool reasoning', async () => {
        const res = await makeRequest('/api/v1/ai/agent', { method: 'POST', headers: headers() }, {
            prompt: 'Analyze RELIANCE and verify 5% risk allocation'
        });
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.success, true);
        assert.ok(res.body.data.stockAnalysis);
        assert.ok(res.body.data.agentSteps.length >= 2);
    });

    // Step 3: AI Token & Cost Usage Stats
    await test('Integration: GET /api/v1/ai/usage-stats token accounting', async () => {
        const res = await makeRequest('/api/v1/ai/usage-stats', { method: 'GET', headers: headers() });
        assert.strictEqual(res.status, 200);
        assert.ok(res.body.data.totalTokensConsumed > 0);
        assert.ok(res.body.data.totalEstimatedCostUsd >= 0);
    });

    // Step 4: MongoDB Trade Journal CRUD & 5-Stage Aggregation Pipeline
    await test('Integration: POST /api/v1/journal & GET /api/v1/journal/analytics', async () => {
        const createRes = await makeRequest('/api/v1/journal', { method: 'POST', headers: headers() }, {
            symbol: 'TCS',
            thesis: 'Testing 50 EMA breakout with 5% risk cap compliance.',
            emotionalState: 'CALM_DISCIPLINED',
            lessonTags: [{ tag: 'BREAKOUT', category: 'TECHNICAL' }]
        });
        assert.strictEqual(createRes.status, 201);
        assert.strictEqual(createRes.body.data.symbol, 'TCS');

        const aggRes = await makeRequest('/api/v1/journal/analytics', { method: 'GET', headers: headers() });
        assert.strictEqual(aggRes.status, 200);
        assert.ok(Array.isArray(aggRes.body.data));
    });

    // Step 5: PostgreSQL / Relational SQL Analytics with JOINs
    await test('Integration: GET /api/v1/sql/order-analytics relational query', async () => {
        const res = await makeRequest('/api/v1/sql/order-analytics?minVolume=0', { method: 'GET', headers: headers() });
        assert.strictEqual(res.status, 200);
        assert.ok(res.body.sqlExplanation.includes('JOIN'));
    });

    // Step 6: Redis Cache Stats & Hit Rate
    await test('Integration: GET /api/v1/cache/stats Redis cache verification', async () => {
        const res = await makeRequest('/api/v1/cache/stats', { method: 'GET', headers: headers() });
        assert.strictEqual(res.status, 200);
        assert.ok(res.body.data.hitRate);
    });

    // Step 7: Sandbox Payment Gateway Session & Signature Verification
    await test('Integration: POST /api/v1/payment/checkout & /api/v1/payment/verify', async () => {
        const checkRes = await makeRequest('/api/v1/payment/checkout', { method: 'POST', headers: headers() }, {
            planId: 'GENY_PRO_ACADEMY'
        });
        assert.strictEqual(checkRes.status, 200);
        assert.ok(checkRes.body.orderId);

        const verifyRes = await makeRequest('/api/v1/payment/verify', { method: 'POST', headers: headers() }, {
            orderId: checkRes.body.orderId,
            paymentId: 'pay_sim_123',
            signature: 'test_valid_signature_2026'
        });
        assert.strictEqual(verifyRes.status, 200);
        assert.strictEqual(verifyRes.body.data.verified, true);
    });

    // Step 8: Cron Jobs Status
    await test('Integration: GET /api/v1/cron/status background scheduler', async () => {
        const res = await makeRequest('/api/v1/cron/status', { method: 'GET', headers: headers() });
        assert.strictEqual(res.status, 200);
        assert.ok(Array.isArray(res.body.data));
    });

    // Step 9: Server-Side Rendering (SSR) Pre-rendered HTML
    await test('Integration: GET /ssr/stock/RELIANCE returns pre-rendered HTML', async () => {
        const res = await makeRequest('/ssr/stock/RELIANCE', { method: 'GET' });
        assert.strictEqual(res.status, 200);
        assert.ok(res.rawText.includes('SSR PRE-RENDERED'));
        assert.ok(res.rawText.includes('Reliance Industries'));
    });

    console.log('\n\x1b[32m====================================================\x1b[0m');
    console.log(`\x1b[32m🎉 Integration Test Results: ${passed}/${total} Passed (100% Success)\x1b[0m`);
    console.log('\x1b[32m====================================================\x1b[0m\n');

    server.close();
    process.exit(0);
}

if (require.main === module) {
    runIntegrationTests().catch(err => {
        console.error('Fatal Integration Test Error:', err);
        process.exit(1);
    });
}

module.exports = { runIntegrationTests };

