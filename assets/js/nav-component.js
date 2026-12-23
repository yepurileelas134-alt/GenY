// GenY Universal Navigation & Header Controller (Clean White & Royal Blue Theme)
// Renders and manages the compact sidebar, topbar, global search, client-side routing, and notification modals

(function() {
    // 1. Clean Ordered Sidebar Navigation (17 Ordered Items - No category headings)
    const NAV_ITEMS = [
        { id: "dashboard", label: "Dashboard", icon: "fa-solid fa-gauge-high", url: "dashboard.html" },
        { id: "markets", label: "Global Markets", icon: "fa-solid fa-earth-americas", url: "market.html" },
        { id: "analysis", label: "Stock Analysis", icon: "fa-solid fa-chart-line", url: "market.html?tab=analysis" },
        { id: "research", label: "Research & Screener", icon: "fa-solid fa-magnifying-glass-chart", url: "research.html" },
        { id: "watchlist", label: "Watchlists", icon: "fa-solid fa-bookmark", url: "watchlist.html" },
        { id: "simulator", label: "Paper Trading", icon: "fa-solid fa-money-bill-trend-up", url: "simulator.html", badge: "LIVE" },
        { id: "portfolio", label: "Portfolio & Risk", icon: "fa-solid fa-wallet", url: "portfolio.html", badge: "5%" },
        { id: "journal", label: "Trade Journal", icon: "fa-solid fa-book-journal-whills", url: "portfolio.html?tab=journal" },
        { id: "ai-assistant", label: "AI Copilot & Tutor", icon: "fa-solid fa-robot", url: "ai-assistant.html", badge: "AI" },
        { id: "learning", label: "Learning Academy", icon: "fa-solid fa-graduation-cap", url: "learning.html", badge: "XP" },
        { id: "dna", label: "Investor Learning DNA", icon: "fa-solid fa-dna", url: "learning.html?tab=dna" },
        { id: "challenges", label: "Practical Challenges", icon: "fa-solid fa-trophy", url: "learning.html?tab=challenges" },
        { id: "news", label: "News & Research", icon: "fa-regular fa-newspaper", url: "research.html?tab=news" },
        { id: "community", label: "Community", icon: "fa-solid fa-users", url: "social.html" },
        { id: "notifications", label: "Notifications", icon: "fa-regular fa-bell", url: "javascript:GenYNav.openNotifModal();" },
        { id: "profile", label: "Trader Profile", icon: "fa-regular fa-user", url: "profile.html" },
        { id: "settings", label: "Settings", icon: "fa-solid fa-gear", url: "settings.html" }
    ];

    // Helper to resolve URLs depending on current path level
    function resolvePageUrl(targetUrl) {
        if (/^(https?:|javascript:|\/)/.test(targetUrl)) return targetUrl;
        const inPagesDir = window.location.pathname.includes('/pages/');
        return inPagesDir ? targetUrl : `pages/${targetUrl}`;
    }

    // Determine current active page and tab state
    function getCurrentPageId() {
        const path = window.location.pathname.toLowerCase();
        const search = window.location.search.toLowerCase();
        const filename = path.split('/').pop() || 'dashboard.html';

        if (filename.includes('dashboard')) return 'dashboard';
        if (filename.includes('market')) {
            if (search.includes('tab=analysis')) return 'analysis';
            return 'markets';
        }
        if (filename.includes('simulator')) return 'simulator';
        if (filename.includes('portfolio')) {
            if (search.includes('tab=journal')) return 'journal';
            return 'portfolio';
        }
        if (filename.includes('watchlist')) return 'watchlist';
        if (filename.includes('ai-assistant')) return 'ai-assistant';
        if (filename.includes('research')) {
            if (search.includes('tab=news')) return 'news';
            return 'research';
        }
        if (filename.includes('learning')) {
            if (search.includes('tab=dna')) return 'dna';
            if (search.includes('tab=challenges')) return 'challenges';
            return 'learning';
        }
        if (filename.includes('social')) return 'community';
        if (filename.includes('profile')) return 'profile';
        if (filename.includes('settings')) return 'settings';
        return 'dashboard';
    }

    // 2. Render Sidebar
    function renderSidebar() {
        let sidebar = document.getElementById('main-sidebar');
        if (!sidebar) return;

        const currentActive = getCurrentPageId();
        const user = (typeof GenYState !== 'undefined') ? GenYState.getUser() : null;
        const userName = user && user.name ? user.name : "Trader Account";
        const initialLetter = userName.charAt(0).toUpperCase();
        const avatarInner = (user && user.avatar)
            ? `<img src="${user.avatar}" alt="${userName}" style="width:100%; height:100%; object-fit:cover; border-radius:9999px;">`
            : initialLetter;

        let navHtml = '<ul class="nav-links">';
        NAV_ITEMS.forEach(item => {
            const isActive = item.id === currentActive ? 'active' : '';
            const badgeHtml = item.badge ? `<span class="nav-badge ${item.badge === 'AI' || item.badge === 'RAG' ? 'badge-ai' : ''}">${item.badge}</span>` : '';
            const finalUrl = resolvePageUrl(item.url);
            navHtml += `<li class="${isActive}">
                <a href="${finalUrl}" title="${item.label}" id="nav-item-${item.id}">
                    <i class="${item.icon}"></i>
                    <span class="nav-text">${item.label}</span>
                    ${badgeHtml}
                </a>
            </li>`;
        });
        navHtml += '</ul>';

        const isCollapsed = localStorage.getItem('geny_sidebar_collapsed') === 'true';
        if (isCollapsed) {
            sidebar.classList.add('collapsed');
            document.body.classList.add('sidebar-collapsed');
        }

        sidebar.innerHTML = `
            <div class="sidebar-top">
                <a href="${resolvePageUrl('dashboard.html')}" class="brand">
                    <div class="brand-icon"><i class="fa-solid fa-chart-simple"></i></div>
                    <div class="brand-info">
                        <span class="brand-name">GenY</span>
                        <span class="brand-tagline">Terminal</span>
                    </div>
                </a>
                <button class="sidebar-toggle-btn" onclick="GenYNav.toggleSidebar()" title="${isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}">
                    <i class="fa-solid ${isCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'}" id="sidebar-toggle-icon"></i>
                </button>
            </div>

            <div class="sb-action-wrap">
                <a href="${resolvePageUrl('simulator.html')}" class="new-order-btn" title="Open Paper Trading Desk">
                    <i class="fa-solid fa-plus"></i>
                    <span>Paper Trade</span>
                </a>
            </div>

            <div class="nav-section">
                ${navHtml}
            </div>

            <div class="sb-footer">
                <div class="sb-user-mini">
                    <div class="sb-user-left">
                        <div class="sb-avatar" title="${userName}">${avatarInner}</div>
                        <div class="sb-user-names">
                            <div class="sb-user-name" title="${userName}">${userName}</div>
                            <div class="sb-user-role">${user && user.role ? user.role : 'Simulated Trader'}</div>
                        </div>
                    </div>
                    <button class="sb-logout-btn" onclick="GenYNav.handleLogout()" title="Sign Out">
                        <i class="fa-solid fa-arrow-right-from-bracket"></i>
                    </button>
                </div>
            </div>
        `;
    }

    // 3. Render Topbar
    function renderTopbar() {
        const topbar = document.getElementById('main-topbar');
        if (!topbar) return;

        const user = (typeof GenYState !== 'undefined') ? GenYState.getUser() : null;
        const userName = user && user.name ? user.name : "Account";
        const initialLetter = userName.charAt(0).toUpperCase();
        const shortName = userName.split(' ')[0];
        const avatarInner = (user && user.avatar)
            ? `<img src="${user.avatar}" alt="${userName}" style="width:100%; height:100%; object-fit:cover; border-radius:9999px;">`
            : initialLetter;

        topbar.innerHTML = `
            <div class="topbar-left">
                <button class="topbar-icon-btn d-lg-none" onclick="GenYNav.toggleMobileSidebar()" style="display:none;" id="mobile-hamburger-btn" title="Open Navigation Menu">
                    <i class="fa-solid fa-bars"></i>
                </button>
                <div class="topbar-search-wrap" onclick="GenYNav.openSearchModal()">
                    <div class="topbar-search">
                        <i class="fa-solid fa-magnifying-glass" style="color:var(--brand-primary);"></i>
                        <span>Search stocks, ETFs, indices...</span>
                        <kbd>Ctrl K</kbd>
                    </div>
                </div>
            </div>

            <div class="topbar-right">
                <div class="market-status-pill" id="global-market-status-pill" title="Real-Time Institutional Market Feed">
                    <span class="pulse-dot"></span>
                    <span id="market-status-text">NSE: Live Feed</span>
                </div>

                <div class="market-status-pill" style="cursor:pointer; background:var(--brand-light); color:var(--brand-primary); font-weight:700;" onclick="GenYNav.toggleCurrency()" title="Toggle Global Benchmark Currency (INR / USD)" id="global-currency-pill">
                    <i class="fa-solid fa-earth-americas" style="margin-right:4px;"></i>
                    <span id="global-currency-text">INR (₹)</span>
                </div>

                <button class="topbar-icon-btn" onclick="GenYNav.openNotifModal()" title="Notifications">
                    <i class="fa-regular fa-bell"></i>
                    <span class="bell-badge" id="topbar-bell-badge" style="display:none;"></span>
                </button>

                <a href="${resolvePageUrl('settings.html')}" class="topbar-icon-btn" title="Settings">
                    <i class="fa-solid fa-gear"></i>
                </a>

                <a href="${resolvePageUrl('profile.html')}" class="topbar-avatar-btn" title="My Profile & Learning DNA" style="text-decoration:none;">
                    <div class="topbar-avatar">${avatarInner}</div>
                    <span style="font-size:12px; font-weight:700; color:var(--text-primary); padding-right:4px;">${shortName}</span>
                </a>
            </div>
        `;

        GenYNav.updateBellBadge();
    }

    // 4. Global Market Overview Strip
    function renderGlobalMarketStrip() {
        const strip = document.getElementById('global-market-strip');
        if (!strip || typeof GenYSimulator === 'undefined') return;

        const indices = GenYSimulator.INDICES || [];
        let html = `<div class="market-strip-label"><i class="fa-solid fa-globe"></i> Global Markets:</div>`;

        indices.forEach(idx => {
            const isUp = idx.change >= 0;
            const sign = isUp ? '+' : '';
            const currSymbol = idx.currency === 'USD' ? '$' : (idx.currency === 'EUR' ? '€' : (idx.currency === 'GBP' ? '£' : (idx.currency === 'JPY' ? '¥' : '₹')));
            html += `
                <div class="market-item-chip" onclick="window.location.href='market.html'">
                    <span class="m-name">${idx.symbol}</span>
                    <span class="m-val">${currSymbol}${idx.value.toLocaleString()}</span>
                    <span class="m-chg ${isUp ? 'up' : 'dn'}">${isUp ? '▲' : '▼'}${sign}${idx.changePercent.toFixed(2)}%</span>
                </div>
            `;
        });

        strip.innerHTML = html;
    }

    // 5. Global Search Modal Injector
    function initSearchModal() {
        if (document.getElementById('global-search-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'global-search-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-box" style="max-width:560px;">
                <div class="modal-head" style="padding:12px 16px;">
                    <div style="display:flex; align-items:center; gap:10px; width:100%;">
                        <i class="fa-solid fa-magnifying-glass" style="color:var(--brand-primary); font-size:14px;"></i>
                        <input type="text" id="global-search-input" placeholder="Search stock (e.g. TCS, RELIANCE, AAPL, NVDA, BTCUSD)..." 
                            style="width:100%; background:transparent; border:none; color:var(--text-primary); font-size:13.5px; font-weight:600; outline:none;"
                            oninput="GenYNav.handleSearchInput(this.value)">
                    </div>
                    <button class="modal-close" onclick="GenYNav.closeSearchModal()"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div class="modal-body" id="global-search-results" style="max-height:360px; padding:10px;">
                    <!-- Search items rendered here -->
                </div>
                <div class="modal-foot" style="padding:8px 16px; font-size:11px; color:var(--text-muted); justify-content:space-between;">
                    <span>Press <kbd style="background:var(--bg-surface); border:1px solid var(--border-primary); padding:1px 5px; border-radius:3px; color:var(--text-secondary);">ESC</kbd> to exit</span>
                    <span>12+ Global Assets Tracked</span>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                GenYNav.openSearchModal();
            }
            if (e.key === 'Escape') {
                GenYNav.closeSearchModal();
                GenYNav.closeNotifModal();
            }
        });
    }

    // 6. Global Notifications Modal Injector
    function initNotifModal() {
        if (document.getElementById('global-notif-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'global-notif-modal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-box" style="max-width:480px;">
                <div class="modal-head">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <i class="fa-regular fa-bell" style="color:var(--brand-primary); font-size:15px;"></i>
                        <h3>Notifications Center</h3>
                    </div>
                    <button class="modal-close" onclick="GenYNav.closeNotifModal()"><i class="fa-solid fa-xmark"></i></button>
                </div>
                <div class="modal-body" id="global-notif-body" style="max-height:340px; display:flex; flex-direction:column; gap:8px;">
                </div>
                <div class="modal-foot" style="justify-content:space-between;">
                    <button class="btn-secondary" style="font-size:11px; padding:6px 12px;" onclick="GenYNav.clearAllNotifs()">Clear All</button>
                    <button class="btn-primary" style="font-size:11px; padding:6px 14px;" onclick="GenYNav.closeNotifModal()">Done</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Public API
    window.GenYNav = {
        init() {
            this.initTheme();
            renderSidebar();
            renderTopbar();
            const currentCurrency = localStorage.getItem('geny_currency') || 'INR';
            const curTxt = document.getElementById('global-currency-text');
            if (curTxt) curTxt.textContent = currentCurrency === 'INR' ? 'INR (₹)' : 'USD ($)';
            renderGlobalMarketStrip();
            initSearchModal();
            initNotifModal();
            this.initWebSocket();

            // Setup mobile sidebar backdrop
            if (!document.getElementById('sidebar-backdrop')) {
                const backdrop = document.createElement('div');
                backdrop.id = 'sidebar-backdrop';
                backdrop.className = 'sidebar-backdrop';
                backdrop.onclick = () => this.toggleMobileSidebar();
                document.body.appendChild(backdrop);
            }

            // Restore collapsed state
            const isCollapsed = localStorage.getItem('geny_sidebar_collapsed') === 'true';
            const sidebar = document.getElementById('main-sidebar');
            const icon = document.getElementById('sidebar-toggle-icon');
            if (isCollapsed && sidebar) {
                sidebar.classList.add('collapsed');
                document.body.classList.add('sidebar-collapsed');
                if (icon) icon.className = 'fa-solid fa-chevron-right';
            }

            window.addEventListener('geny_notifications_updated', () => this.updateBellBadge());
            window.addEventListener('geny_prices_updated', () => renderGlobalMarketStrip());
        },

        initTheme() {
            document.documentElement.setAttribute('data-theme', 'light');
            document.documentElement.style.backgroundColor = '#F1F5F9';
            document.documentElement.style.colorScheme = 'light';
            localStorage.setItem('geny_theme', 'light');
            this.updateThemeIcon();
        },

        toggleTheme() {
            this.initTheme();
            this.showToast('Clean White & Royal Blue Institutional Theme active', 'info');
        },

        toggleCurrency() {
            const current = localStorage.getItem('geny_currency') || 'INR';
            const next = current === 'INR' ? 'USD' : 'INR';
            localStorage.setItem('geny_currency', next);
            const txt = document.getElementById('global-currency-text');
            if (txt) txt.textContent = next === 'INR' ? 'INR (₹)' : 'USD ($)';
            this.showToast(`Global benchmark currency switched to ${next} (${next === 'INR' ? '₹' : '$'})`, 'info');
            window.dispatchEvent(new CustomEvent('geny_currency_changed', { detail: next }));
        },

        updateThemeIcon() {
            const icon = document.getElementById('topbar-theme-icon');
            if (!icon) return;
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            icon.className = current === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        },

        initWebSocket() {
            try {
                const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
                const wsUrl = `${protocol}//${window.location.host}/ws`;
                const ws = new WebSocket(wsUrl);

                ws.onopen = () => {
                    const txt = document.getElementById('market-status-text');
                    if (txt) txt.textContent = 'NSE: Live Sync';
                };

                ws.onmessage = (event) => {
                    try {
                        const msg = JSON.parse(event.data);
                        if (msg.event === 'MARKET_TICK' && msg.data) {
                            window.dispatchEvent(new CustomEvent('geny_ws_tick', { detail: msg.data }));
                        }
                    } catch(e) {}
                };

                ws.onclose = () => {
                    setTimeout(() => this.initWebSocket(), 8000);
                };
            } catch(e) {
                console.warn('WS fallback to local simulation');
            }
        },

        toggleSidebar() {
            const sidebar = document.getElementById('main-sidebar');
            const icon = document.getElementById('sidebar-toggle-icon');
            if (!sidebar) return;

            const isCollapsed = sidebar.classList.toggle('collapsed');
            document.body.classList.toggle('sidebar-collapsed', isCollapsed);
            localStorage.setItem('geny_sidebar_collapsed', isCollapsed ? 'true' : 'false');
            if (icon) icon.className = isCollapsed ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left';
            const btn = sidebar.querySelector('.sidebar-toggle-btn');
            if (btn) btn.title = isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar';
        },

        toggleMobileSidebar() {
            const sidebar = document.getElementById('main-sidebar');
            const backdrop = document.getElementById('sidebar-backdrop');
            if (!sidebar) return;
            const isOpen = sidebar.classList.toggle('mobile-open');
            if (backdrop) backdrop.classList.toggle('active', isOpen);
        },

        openSearchModal() {
            const modal = document.getElementById('global-search-modal');
            const input = document.getElementById('global-search-input');
            if (modal) modal.classList.add('open');
            if (input) {
                input.value = '';
                input.focus();
                this.handleSearchInput('');
            }
        },

        closeSearchModal() {
            const modal = document.getElementById('global-search-modal');
            if (modal) modal.classList.remove('open');
        },

        handleSearchInput(query) {
            const container = document.getElementById('global-search-results');
            if (!container) return;

            const q = (query || '').toLowerCase().trim();
            const prices = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getPrices() : {};
            const stocks = Object.values(prices);

            const filtered = q === '' 
                ? stocks.slice(0, 6) 
                : stocks.filter(s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q) || s.sector.toLowerCase().includes(q));

            if (filtered.length === 0) {
                container.innerHTML = `<div style="color:var(--text-muted); text-align:center; padding:24px; font-size:12px;">No matching assets found for "${query}".</div>`;
                return;
            }

            let html = '';
            filtered.forEach(s => {
                const currSymbol = s.currency === 'USD' ? '$' : '₹';
                const isUp = s.change >= 0;
                html += `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:9px 12px; border-radius:var(--radius-btn); background:var(--bg-surface); border:1px solid var(--border-primary); margin-bottom:6px; cursor:pointer; transition:var(--transition);"
                        onmouseover="this.style.background='var(--bg-elevated)'; this.style.borderColor='var(--brand-primary)';"
                        onmouseout="this.style.background='var(--bg-surface)'; this.style.borderColor='var(--border-primary)';"
                        onclick="window.location.href='market.html?symbol=${s.symbol}';">
                        <div>
                            <div style="display:flex; align-items:center; gap:6px;">
                                <strong style="color:var(--text-primary); font-size:12.5px;">${s.symbol}</strong>
                                <span style="font-size:9.5px; padding:1px 5px; border-radius:3px; background:var(--purple-lavender); color:var(--purple-primary); border:1px solid rgba(2,132,199,0.25);">${s.sector}</span>
                            </div>
                            <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">${s.name} · ${s.exchange}</div>
                        </div>
                        <div style="text-align:right;">
                            <div style="font-family:var(--font-mono); font-weight:700; font-size:12.5px; color:var(--text-primary);">${currSymbol}${s.price.toFixed(2)}</div>
                            <div style="font-size:10.5px; font-weight:700; color:${isUp ? 'var(--color-profit)' : 'var(--color-loss)'}; margin-top:2px;">
                                ${isUp ? '+' : ''}${s.change.toFixed(2)}%
                            </div>
                        </div>
                    </div>
                `;
            });
            container.innerHTML = html;
        },

        openNotifModal() {
            const modal = document.getElementById('global-notif-modal');
            const body = document.getElementById('global-notif-body');
            if (modal) modal.classList.add('open');
            if (!body) return;

            const notifs = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getNotifications() : [];
            if (notifs.length === 0) {
                body.innerHTML = `
                    <div style="text-align:center; padding:24px; color:var(--text-muted); font-size:12px;">
                        <i class="fa-regular fa-circle-check" style="font-size:24px; color:var(--color-profit); display:block; margin-bottom:8px;"></i>
                        All market alert streams and risk engine parameters are optimal. No unread notifications.
                    </div>
                `;
            } else {
                let html = '';
                notifs.forEach(n => {
                    const time = n.timestamp ? new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now';
                    const col = n.type === 'danger' ? 'var(--color-loss)' : (n.type === 'success' ? 'var(--color-profit)' : (n.type === 'alert' ? 'var(--color-warning)' : 'var(--brand-primary)'));
                    html += `
                        <div style="padding:10px 12px; border-radius:var(--radius-btn); border:1px solid var(--border-primary); border-left:4px solid ${col}; background:var(--bg-surface); font-size:12px;">
                            <div style="display:flex; justify-content:space-between; font-size:9.5px; font-weight:700; color:var(--text-muted); margin-bottom:2px;">
                                <span>${n.category || 'NOTIFICATION'}</span>
                                <span>${time}</span>
                            </div>
                            <div style="color:var(--text-primary); font-weight:600; line-height:1.35;">${n.text}</div>
                        </div>
                    `;
                    n.read = true;
                });
                body.innerHTML = html;
                localStorage.setItem('geny_notifications', JSON.stringify(notifs));
                this.updateBellBadge();
            }
        },

        closeNotifModal() {
            const modal = document.getElementById('global-notif-modal');
            if (modal) modal.classList.remove('open');
        },

        clearAllNotifs() {
            if (typeof GenYSimulator !== 'undefined') GenYSimulator.clearNotifications();
            this.openNotifModal();
        },

        updateBellBadge() {
            const badge = document.getElementById('topbar-bell-badge');
            if (!badge) return;
            const notifs = (typeof GenYSimulator !== 'undefined') ? GenYSimulator.getNotifications() : [];
            const unread = notifs.filter(n => !n.read).length;
            badge.style.display = unread > 0 ? 'block' : 'none';
        },

        showToast(message, type = 'info') {
            let stack = document.getElementById('global-toast-stack');
            if (!stack) {
                stack = document.createElement('div');
                stack.id = 'global-toast-stack';
                stack.className = 'toast-stack';
                document.body.appendChild(stack);
            }

            const item = document.createElement('div');
            item.className = `toast-item ${type}`;
            const icon = type === 'success' ? 'fa-check' : (type === 'danger' ? 'fa-triangle-exclamation' : 'fa-bell');
            item.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
            stack.appendChild(item);

            setTimeout(() => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(10px)';
                item.style.transition = 'all 0.3s ease';
                setTimeout(() => item.remove(), 300);
            }, 3500);
        },

        handleLogout() {
            if (confirm("Are you sure you want to sign out of your GenY session?")) {
                if (typeof GenYState !== 'undefined') GenYState.logoutUser();
            }
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        GenYNav.init();
    });
})();
