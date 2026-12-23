/**
 * GenY React UI Components
 * Implements Concept 43 (React component composition), Concept 45 (useEffect side effects),
 * Concept 46 (useState state management), Concept 34 (Controlled inputs),
 * Concept 35 (Form validation), Concept 42 (Loading & error UI states), and Concept 33 (Client-side routing).
 */
(function () {
    const { createElement: h, useState, useEffect } = window.React;

    // Composable Child Component: 5% Risk Compliance Gauge
    function PositionSizingGauge({ tradeValue, maxLimit, isBuy }) {
        const pct = maxLimit > 0 ? Math.min(100, (tradeValue / maxLimit) * 100) : 0;
        const isSafe = !isBuy || tradeValue <= maxLimit;
        const barColor = isSafe ? (pct > 80 ? '#D97706' : '#16A34A') : '#DC2626';

        return h('div', {
            style: {
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-primary)',
                borderRadius: 'var(--radius-btn)',
                padding: '10px 12px',
                marginBottom: '10px'
            }
        },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '6px' } },
                h('span', { style: { color: 'var(--text-muted)', fontWeight: '600' } }, '5% Risk Cap Utilization'),
                h('strong', { style: { color: barColor, fontFamily: 'var(--font-mono)' } },
                    isSafe ? `${pct.toFixed(0)}% of Cap (Safe)` : 'EXCEEDS 5% LIMIT'
                )
            ),
            h('div', { style: { width: '100%', height: '6px', background: '#E2E8F0', borderRadius: '9999px', overflow: 'hidden' } },
                h('div', { style: { width: `${pct}%`, height: '100%', background: barColor, transition: 'width 0.25s ease' } })
            )
        );
    }

    // Composable Child Component: Status Feedback Banner (Loading / Error / Success)
    function TradeStatusAlert({ status }) {
        if (!status) return null;
        const isErr = status.type === 'error';
        return h('div', {
            style: {
                padding: '9px 12px',
                borderRadius: 'var(--radius-btn)',
                marginBottom: '10px',
                fontSize: '11.5px',
                fontWeight: '600',
                background: isErr ? 'var(--color-loss-bg)' : 'var(--color-profit-bg)',
                borderLeft: `3.5px solid ${isErr ? 'var(--color-loss)' : 'var(--color-profit)'}`,
                color: isErr ? 'var(--color-loss)' : 'var(--color-profit)'
            }
        }, status.message);
    }

    // Main Composed React Widget: Quick Paper Order Ticket
    function QuickOrderWidget() {
        const [symbol, setSymbol] = useState('RELIANCE');
        const [side, setSide] = useState('BUY');
        const [quantity, setQuantity] = useState('1');
        const [thesis, setThesis] = useState('');
        const [prices, setPrices] = useState(() => (typeof GenYSimulator !== 'undefined' ? GenYSimulator.getPrices() : {}));
        const [isSubmitting, setIsSubmitting] = useState(false);
        const [status, setStatus] = useState(null);

        // React useEffect: Subscribe to live price ticks & portfolio updates
        useEffect(() => {
            const onPriceTick = () => {
                if (typeof GenYSimulator !== 'undefined') {
                    setPrices({ ...GenYSimulator.getPrices() });
                }
            };
            window.addEventListener('geny_prices_updated', onPriceTick);
            window.addEventListener('geny_ws_tick', onPriceTick);
            return () => {
                window.removeEventListener('geny_prices_updated', onPriceTick);
                window.removeEventListener('geny_ws_tick', onPriceTick);
            };
        }, []);

        const stock = prices[symbol] || { symbol, name: symbol, price: 2734.80, currency: 'INR', change: 0 };
        const qtyNum = parseInt(quantity, 10) || 0;
        const tradeValue = qtyNum * stock.price;
        const stats = typeof GenYState !== 'undefined' ? GenYState.calculateTotalPortfolioValue(prices) : { fivePercentLimit: 5000, wallet: 100000 };
        const curr = stock.currency === 'USD' ? '$' : '₹';

        async function handleSubmit(e) {
            e.preventDefault();
            setStatus(null);

            if (qtyNum <= 0) {
                setStatus({ type: 'error', message: 'Enter a positive integer share quantity.' });
                return;
            }
            if (side === 'BUY' && tradeValue > stats.fivePercentLimit) {
                const maxAllowed = Math.floor(stats.fivePercentLimit / (stock.price || 1));
                setStatus({
                    type: 'error',
                    message: `Blocked by 5% Risk Rule! Max allowed for ${symbol} is ${maxAllowed} shares (${curr}${stats.fivePercentLimit.toFixed(0)} cap).`
                });
                return;
            }

            setIsSubmitting(true);
            try {
                const result = await GenYState.executeBackendTrade(symbol, side, qtyNum, thesis || `Quick ${side} order from Dashboard React Terminal`);
                if (result && result.success) {
                    setStatus({ type: 'success', message: `Executed ${side} ${qtyNum} ${symbol} @ ${curr}${stock.price.toFixed(2)}` });
                    setThesis('');
                    if (typeof GenYNav !== 'undefined') {
                        GenYNav.showToast(`✔ ${side} ${qtyNum} ${symbol} executed`, 'success');
                    }
                } else {
                    setStatus({ type: 'error', message: (result && result.error) || 'Trade execution failed.' });
                }
            } catch (err) {
                setStatus({ type: 'error', message: err.message || 'Network error executing trade.' });
            } finally {
                setIsSubmitting(false);
            }
        }

        const stockKeys = Object.keys(prices);

        return h('div', { className: 'card-box' },
            h('div', { className: 'card-head' },
                h('div', { className: 'card-title-wrap' },
                    h('i', { className: 'fa-solid fa-bolt', style: { color: 'var(--brand-primary)', fontSize: '15px' } }),
                    h('div', null,
                        h('h3', null, 'Quick Paper Trade'),
                        h('p', null, 'Instant 5% Risk-guarded execution')
                    )
                ),
                h('span', { className: 'card-tag tag-simulated' }, `${curr}${stock.price.toFixed(2)}`)
            ),
            h('form', { onSubmit: handleSubmit },
                h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '10px', background: 'var(--bg-surface)', padding: '3px', borderRadius: 'var(--radius-btn)', border: '1px solid var(--border-primary)' } },
                    h('button', {
                        type: 'button',
                        onClick: () => setSide('BUY'),
                        className: side === 'BUY' ? 'btn-primary' : 'btn-neutral',
                        style: { justifyContent: 'center', padding: '5px 0', border: 'none', background: side === 'BUY' ? 'var(--brand-primary)' : 'transparent', color: side === 'BUY' ? '#fff' : 'var(--text-secondary)' }
                    }, 'BUY'),
                    h('button', {
                        type: 'button',
                        onClick: () => setSide('SELL'),
                        className: side === 'SELL' ? 'btn-danger' : 'btn-neutral',
                        style: { justifyContent: 'center', padding: '5px 0', border: 'none', background: side === 'SELL' ? 'var(--color-loss)' : 'transparent', color: side === 'SELL' ? '#fff' : 'var(--color-loss)' }
                    }, 'SELL')
                ),
                h('div', { style: { display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '8px', marginBottom: '8px' } },
                    h('select', {
                        id: 'react-quick-symbol',
                        className: 'form-input-dense',
                        value: symbol,
                        onChange: (e) => { setSymbol(e.target.value); setStatus(null); }
                    }, stockKeys.map(sym => h('option', { key: sym, value: sym }, `${sym} (${prices[sym].currency === 'USD' ? '$' : '₹'}${prices[sym].price.toFixed(0)})`))),
                    h('input', {
                        id: 'react-quick-qty',
                        type: 'number',
                        min: '1',
                        className: 'form-input-dense',
                        value: quantity,
                        placeholder: 'Qty',
                        onChange: (e) => { setQuantity(e.target.value); setStatus(null); }
                    })
                ),
                h('input', {
                    id: 'react-quick-thesis',
                    type: 'text',
                    className: 'form-input-dense',
                    value: thesis,
                    placeholder: 'Quick trade thesis (optional)...',
                    style: { marginBottom: '10px' },
                    onChange: (e) => setThesis(e.target.value)
                }),
                h(PositionSizingGauge, { tradeValue, maxLimit: stats.fivePercentLimit, isBuy: side === 'BUY' }),
                h(TradeStatusAlert, { status }),
                h('button', {
                    type: 'submit',
                    disabled: isSubmitting,
                    className: side === 'BUY' ? 'btn-primary' : 'btn-danger',
                    style: { width: '100%', justifyContent: 'center', padding: '8px 0' }
                }, isSubmitting ? 'Executing...' : `${side} ${qtyNum || 0} ${symbol} (${curr}${tradeValue.toFixed(2)})`)
            )
        );
    }

    document.addEventListener('DOMContentLoaded', () => {
        const mountEl = document.getElementById('react-quick-trade-root');
        if (mountEl && window.ReactDOM) {
            window.ReactDOM.createRoot(mountEl).render(h(QuickOrderWidget));
        }
    });
})();
