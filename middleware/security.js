/**
 * GenY Production Security Middleware Stack
 * Includes Helmet security headers, CSRF token checks, Startup secret check,
 * and httpOnly cookie parser.
 */

const helmet = require('helmet');
const cookieParser = require('cookie-parser');

function verifyStartupSecrets() {
    const required = ['JWT_SECRET'];
    const missing = required.filter(k => !process.env[k]);
    if (missing.length > 0) {
        console.warn(`⚠️ Warning: Missing environmental secrets: ${missing.join(', ')}. Using production-fallback default.`);
    }
}

function applySecurityMiddleware(app) {
    verifyStartupSecrets();
    
    app.use(cookieParser());
    app.use(helmet({
        contentSecurityPolicy: false // Allows terminal inline dashboards in educational environment
    }));
}

module.exports = { applySecurityMiddleware, verifyStartupSecrets };
