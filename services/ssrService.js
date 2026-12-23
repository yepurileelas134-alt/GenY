/**
 * GenY Server-Side Rendering (SSR) Service
 * Implements Concept 63: Server-side rendering
 * Generates pre-rendered HTML cards for fast initial content delivery & SEO
 */

class SSRService {
    renderStockCard(stock) {
        const isUp = (stock.change || 0) >= 0;
        const changeClass = isUp ? 'color: #168A4A;' : 'color: #C62828;';
        const changeSign = isUp ? '+' : '';

        return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <title>${stock.name} (${stock.symbol}) — GenY Stock Intelligence</title>
            <meta name="description" content="Institutional analysis and 5% risk metrics for ${stock.name} (${stock.symbol}).">
            <style>
                body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #F1F5F9; color: #0F172A; padding: 32px 24px; margin: 0; }
                .ssr-card { max-width: 640px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-top: 4px solid #2563EB; border-radius: 14px; padding: 28px; box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06); }
                .ssr-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E2E8F0; padding-bottom: 14px; margin-bottom: 16px; }
                .ssr-badge { background: #EFF6FF; color: #2563EB; border: 1px solid #BFDBFE; font-weight: 800; font-size: 11px; padding: 4px 10px; border-radius: 9999px; }
                .ssr-price { font-size: 30px; font-weight: 900; color: #0F172A; }
                .ssr-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 18px; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 16px; border-radius: 10px; font-size: 13px; }
                .ssr-actions { display: flex; gap: 10px; margin-top: 20px; }
                .ssr-btn { display: inline-block; padding: 9px 16px; border-radius: 6px; font-size: 12.5px; font-weight: 700; text-decoration: none; }
                .ssr-btn-primary { background: #2563EB; color: #FFFFFF; }
                .ssr-btn-secondary { background: #FFFFFF; color: #2563EB; border: 1px solid #2563EB; }
            </style>
        </head>
        <body>
            <div class="ssr-card">
                <div class="ssr-header">
                    <div>
                        <h1 style="font-size:20px; font-weight:900; margin:0; color:#0F172A;">${stock.name} (${stock.symbol})</h1>
                        <span style="font-size:12px; color:#64748B;">Sector: ${stock.sector} · ${stock.industry || 'Equity'}</span>
                    </div>
                    <span class="ssr-badge">SSR PRE-RENDERED</span>
                </div>
                <div class="ssr-price">
                    ${stock.currency === 'USD' ? '$' : '₹'}${(stock.price || 0).toFixed(2)}
                    <span style="font-size: 16px; font-weight: 700; ${changeClass}">
                        ${changeSign}${(stock.change || 0).toFixed(2)}%
                    </span>
                </div>
                <div class="ssr-metrics">
                    <div><strong>P/E Ratio:</strong> ${stock.pe || 'N/A'}</div>
                    <div><strong>52W High:</strong> ${stock.currency === 'USD' ? '$' : '₹'}${stock.high52 || 'N/A'}</div>
                    <div><strong>52W Low:</strong> ${stock.currency === 'USD' ? '$' : '₹'}${stock.low52 || 'N/A'}</div>
                    <div><strong>Market Cap:</strong> ${stock.marketCap || 'Large Cap'}</div>
                </div>
                <p style="font-size:12.5px; color:#475569; margin-top:16px; line-height:1.5;">
                    ${stock.description || 'Protected by GenY 5% Risk Engine. Open terminal to simulate execution.'}
                </p>
                <div class="ssr-actions">
                    <a href="/pages/simulator.html?symbol=${stock.symbol}" class="ssr-btn ssr-btn-primary">Trade ${stock.symbol} in Simulator →</a>
                    <a href="/pages/market.html?symbol=${stock.symbol}&tab=analysis" class="ssr-btn ssr-btn-secondary">Back to Market Hub</a>
                </div>
            </div>
        </body>
        </html>
        `;
    }
}

module.exports = new SSRService();
