/**
 * Dedicated Market Data Provider & Schema Validator Test Suite
 */

const assert = require('assert');
const { marketDataProvider, SYMBOL_MAPPING, isMarketOpen } = require('../services/marketData');

async function runMarketDataTests() {
    console.log('\x1b[34m====================================================\x1b[0m');
    console.log('\x1b[34m🧪 Running Live Market Data Provider Tests\x1b[0m');
    console.log('\x1b[34m====================================================\x1b[0m\n');

    // Test 1: Symbol Mapping Completeness
    const catalogKeys = Object.keys(SYMBOL_MAPPING);
    assert.strictEqual(catalogKeys.length >= 12, true, 'All catalog symbols must be mapped');
    assert.strictEqual(SYMBOL_MAPPING['RELIANCE'].yahoo, 'RELIANCE.NS');
    assert.strictEqual(SYMBOL_MAPPING['TCS'].yahoo, 'TCS.NS');
    assert.strictEqual(SYMBOL_MAPPING['BTCUSD'].type, 'CRYPTO_SIMULATED');
    console.log('\x1b[32m✔ [PASS] Symbol Mapping Completeness (NSE, US, Crypto)\x1b[0m');

    // Test 2: Market Hours Detection
    const marketState = isMarketOpen();
    assert(typeof marketState.isOpen === 'boolean');
    assert(marketState.status === 'OPEN' || marketState.status === 'CLOSED');
    console.log(`\x1b[32m✔ [PASS] Market Hours Evaluation: Status is ${marketState.status} (${marketState.reason})\x1b[0m`);

    // Test 3: Live / Cached Quote Retrieval
    const quote = await marketDataProvider.getQuote('RELIANCE');
    assert.strictEqual(quote.symbol, 'RELIANCE');
    assert(typeof quote.price === 'number' && quote.price > 0);
    console.log(`\x1b[32m✔ [PASS] Live/Fallback Quote for RELIANCE (Price: ₹${quote.price})\x1b[0m`);

    // Test 4: Simulated BTCUSD Integrity
    const btcQuote = await marketDataProvider.getQuote('BTCUSD');
    assert.strictEqual(btcQuote.symbol, 'BTCUSD');
    assert(btcQuote.price > 0);
    console.log(`\x1b[32m✔ [PASS] BTCUSD Simulated Crypto Engine (Price: $${btcQuote.price})\x1b[0m`);

    // Test 5: Historical Candle Retrieval & Cache
    const result = await marketDataProvider.getHistoricalCandles('TCS', '1mo', '1d');
    const candleList = Array.isArray(result) ? result : (result.candles || []);
    assert(Array.isArray(candleList) && candleList.length > 0);
    assert(candleList[0].close > 0);
    console.log(`\x1b[32m✔ [PASS] Historical Candle Generator (Count: ${candleList.length}, Source: ${result.source || 'YAHOO_FINANCE'})\x1b[0m`);


    console.log('\n\x1b[32m====================================================\x1b[0m');
    console.log('\x1b[32m🎉 Live Market Data Provider Tests: 5/5 Passed\x1b[0m');
    console.log('\x1b[32m====================================================\x1b[0m\n');
}

runMarketDataTests().catch(err => {
    console.error('Market Data Test Failed:', err);
    process.exit(1);
});
