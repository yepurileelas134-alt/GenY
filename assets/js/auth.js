/**
 * GenY Enterprise Authentication Controller
 * Handles Email/Password Auth, Google OAuth Simulation, Password Strength Meter,
 * Show/Hide Password, Email Verification, and Toast Banners.
 */

const GenYAuth = {
    // Evaluate Password Strength
    evaluatePasswordStrength(password) {
        let score = 0;
        if (!password) return { score: 0, label: 'None', color: '#e2e8f0', width: '0%' };

        if (password.length >= 8) score += 25;
        if (/[A-Z]/.test(password)) score += 25;
        if (/[0-9]/.test(password)) score += 25;
        if (/[^A-Za-z0-9]/.test(password)) score += 25;

        if (score <= 25) return { score, label: 'Weak', color: '#ef4444', width: '25%' };
        if (score <= 50) return { score, label: 'Fair', color: '#f59e0b', width: '50%' };
        if (score <= 75) return { score, label: 'Good', color: '#3b82f6', width: '75%' };
        return { score, label: 'Strong', color: '#059669', width: '100%' };
    },

    // Toggle Password Field Visibility
    togglePasswordVisibility(inputId, iconId) {
        const input = document.getElementById(inputId);
        const icon = document.getElementById(iconId);
        if (!input || !icon) return;

        if (input.type === 'password') {
            input.type = 'text';
            icon.className = 'fa-solid fa-eye-slash';
        } else {
            input.type = 'password';
            icon.className = 'fa-solid fa-eye';
        }
    },

    // Toast Notification Banner
    showToast(message, type = 'info') {
        let toast = document.getElementById('geny-auth-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'geny-auth-toast';
            toast.style.cssText = `
                position: fixed;
                top: 24px;
                right: 24px;
                z-index: 9999;
                padding: 14px 20px;
                border-radius: 12px;
                font-family: 'Inter', sans-serif;
                font-size: 13.5px;
                font-weight: 600;
                color: white;
                box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                display: flex;
                align-items: center;
                gap: 10px;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                opacity: 0;
                transform: translateY(-10px);
            `;
            document.body.appendChild(toast);
        }

        const bgColors = {
            success: 'linear-gradient(135deg, #059669, #10b981)',
            error: 'linear-gradient(135deg, #dc2626, #ef4444)',
            info: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
            warning: 'linear-gradient(135deg, #d97706, #f59e0b)'
        };

        const icons = {
            success: '<i class="fa-solid fa-circle-check"></i>',
            error: '<i class="fa-solid fa-circle-exclamation"></i>',
            info: '<i class="fa-solid fa-circle-info"></i>',
            warning: '<i class="fa-solid fa-triangle-exclamation"></i>'
        };

        toast.style.background = bgColors[type] || bgColors.info;
        toast.innerHTML = `${icons[type] || icons.info} <span>${message}</span>`;
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px)';
        }, 3500);
    },

    // Google OAuth Popup Simulation
    loginWithGoogle() {
        const modal = document.createElement('div');
        modal.id = 'google-oauth-modal';
        modal.style.cssText = `
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.6);
            backdrop-filter: blur(4px);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: 'Inter', sans-serif;
        `;

        modal.innerHTML = `
            <div style="background: white; border-radius: 16px; width: 90%; max-width: 400px; padding: 28px; box-shadow: 0 20px 40px rgba(0,0,0,0.25); text-align: center; position: relative;">
                <button onclick="document.getElementById('google-oauth-modal').remove()" style="position: absolute; top: 16px; right: 16px; background: none; border: none; font-size: 18px; color: #64748b; cursor: pointer;">&times;</button>
                
                <svg width="40" height="40" viewBox="0 0 24 24" style="margin-bottom: 12px;">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                
                <h3 style="font-size: 18px; font-weight: 800; color: #0f172a; margin-bottom: 4px;">Sign in with Google</h3>
                <p style="font-size: 12.5px; color: #64748b; margin-bottom: 20px;">Choose an account to continue to GenY Platform</p>
                
                <div style="display: flex; flex-direction: column; gap: 10px; text-align: left;">
                    <div onclick="GenYAuth.selectGoogleAccount('Yepuri Leela S 134', 'yepuri.leela.s.134@kalvium.community')" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid #e2e8f0; border-radius: 12px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#7c3aed'; this.style.background='#faf5ff';" onmouseout="this.style.borderColor='#e2e8f0'; this.style.background='white';">
                        <div style="width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #7c3aed, #ec4899); color: white; font-weight: 800; display: flex; align-items: center; justify-content: center;">Y</div>
                        <div>
                            <strong style="font-size: 13.5px; display: block; color: #0f172a;">Yepuri Leela S 134</strong>
                            <span style="font-size: 11px; color: #64748b;">yepuri.leela.s.134@kalvium.community</span>
                        </div>
                    </div>

                    <div onclick="GenYAuth.selectGoogleAccount('Admin Investor', 'admin@geny.com')" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border: 1px solid #e2e8f0; border-radius: 12px; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.borderColor='#7c3aed'; this.style.background='#faf5ff';" onmouseout="this.style.borderColor='#e2e8f0'; this.style.background='white';">
                        <div style="width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #06b6d4); color: white; font-weight: 800; display: flex; align-items: center; justify-content: center;">A</div>
                        <div>
                            <strong style="font-size: 13.5px; display: block; color: #0f172a;">Admin Investor</strong>
                            <span style="font-size: 11px; color: #64748b;">admin@geny.com</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    },

    // JWT Token Storage & Headers
    getToken() {
        return localStorage.getItem('geny_jwt_token');
    },

    setToken(token) {
        localStorage.setItem('geny_jwt_token', token);
    },

    clearToken() {
        localStorage.removeItem('geny_jwt_token');
    },

    getAuthHeaders() {
        const token = this.getToken();
        return token ? { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
    },

    // Login with Email & Password (Calls REST API /api/v1/auth/login)
    async loginWithCredentials(email, password) {
        try {
            const response = await fetch('/api/v1/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.error?.message || 'Login failed. Please check your credentials.');
            }

            this.setToken(data.data.token);
            if (typeof GenYState !== 'undefined') {
                GenYState.setUser({ ...data.data.user, authenticated: true });
            }
            this.showToast(`Welcome back, ${data.data.user.name}! Redirecting...`, 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
            return data.data;
        } catch (err) {
            this.showToast(err.message, 'error');
            throw err;
        }
    },

    // Register Account (Calls REST API /api/v1/auth/register)
    async registerAccount(name, email, password) {
        try {
            const response = await fetch('/api/v1/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.error?.message || 'Registration failed.');
            }

            this.setToken(data.data.token);
            if (typeof GenYState !== 'undefined') {
                GenYState.setUser({ ...data.data.user, authenticated: true });
            }
            this.showToast(`Account created successfully! Redirecting...`, 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
            return data.data;
        } catch (err) {
            this.showToast(err.message, 'error');
            throw err;
        }
    },

    // Google OAuth (Calls REST API /api/v1/auth/google)
    async selectGoogleAccount(name, email) {
        const modal = document.getElementById('google-oauth-modal');
        if (modal) modal.remove();
        this.showToast(`Authenticating Google Account (${email})...`, 'info');

        try {
            const response = await fetch('/api/v1/auth/google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email })
            });

            const data = await response.json();
            if (!response.ok || !data.success) {
                throw new Error(data.error?.message || 'Google OAuth failed.');
            }

            this.setToken(data.data.token);
            if (typeof GenYState !== 'undefined') {
                GenYState.setUser({ ...data.data.user, authenticated: true });
            }
            this.showToast(`Welcome back, ${name}! Redirecting to Dashboard...`, 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
        } catch (err) {
            this.showToast(err.message, 'error');
        }
    }
};

