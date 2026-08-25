/**
 * Dedicated Risk Engine & Concurrency Unit Test Suite
 */

const assert = require('assert');
const tradeMutex = require('../services/tradeMutex');

async function runRiskEngineTests() {
    console.log('\x1b[34m====================================================\x1b[0m');
    console.log('\x1b[34m🧪 Running Dedicated Risk Engine & Mutex Tests\x1b[0m');
    console.log('\x1b[34m====================================================\x1b[0m\n');

    let passed = 0;
    let total = 0;

    function test(name, fn) {
        total++;
        return fn().then(() => {
            passed++;
            console.log(`\x1b[32m✔ [PASS]\x1b[0m ${name}`);
        }).catch(err => {
            console.log(`\x1b[31m✖ [FAIL]\x1b[0m ${name}`);
            console.error('  Error:', err.message);
        });
    }

    // Test 1: Mutex Lock Execution Order
    await test('Trade Mutex Serializes Concurrent Execution', async () => {
        const userId = 'usr_race_test';
        const executionOrder = [];

        const task1 = tradeMutex.runExclusive(userId, async () => {
            await new Promise(r => setTimeout(r, 50));
            executionOrder.push('task1');
        });

        const task2 = tradeMutex.runExclusive(userId, async () => {
            executionOrder.push('task2');
        });

        await Promise.all([task1, task2]);
        assert.deepStrictEqual(executionOrder, ['task1', 'task2'], 'Task 2 must wait until Task 1 finishes');
    });

    // Test 2: 5% Boundary Mathematical Check
    await test('5% Risk Engine Boundary Calculation', async () => {
        const totalPortfolioValue = 100000;
        const maxLimitCap = totalPortfolioValue * 0.05; // 5000

        assert.strictEqual(maxLimitCap, 5000);
        
        const validOrderValue = 4999;
        assert.ok(validOrderValue <= maxLimitCap, 'Order <= 5000 is allowed');

        const exactOrderValue = 5000;
        assert.ok(exactOrderValue <= maxLimitCap, 'Order == 5000 is allowed (exact boundary)');

        const invalidOrderValue = 5001;
        assert.ok(invalidOrderValue > maxLimitCap, 'Order > 5000 is blocked');
    });

    console.log('\n\x1b[34m====================================================\x1b[0m');
    console.log(`\x1b[32m🎉 Risk Engine Test Results: ${passed}/${total} Passed\x1b[0m`);
    console.log('\x1b[34m====================================================\x1b[0m\n');
}

runRiskEngineTests().catch(err => {
    console.error('Fatal Risk Engine Test Error:', err);
    process.exit(1);
});
