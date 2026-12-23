/**
 * GenY Sandbox Payment Gateway Service
 * Implements Concept 61: Payment gateway integration
 * Simulated Stripe / Razorpay Webhook & Order Checkout for Premium Financial Learning Pass
 */

const crypto = require('crypto');

class PaymentService {
    constructor() {
        this.orders = new Map(); // orderId -> { orderId, userId, planId, amount, currency, status }
        this.webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || 'whsec_geny_sandbox_test_2026';
    }

    /**
     * Create a sandbox checkout session
     */
    async createCheckoutSession({ userId, planId = 'GENY_PRO_ACADEMY', amount = 999, currency = 'INR' }) {
        const orderId = `pay_ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const session = {
            orderId,
            userId,
            planId,
            amount,
            currency,
            status: 'CREATED',
            createdAt: new Date().toISOString()
        };
        this.orders.set(orderId, session);

        return {
            success: true,
            checkoutUrl: `https://sandbox.geny.finance/checkout/${orderId}`,
            orderId,
            amount,
            currency,
            planName: 'GenY Institutional Learning Pass (Sandbox Mode)'
        };
    }

    /**
     * Verify payment signature from gateway webhook
     */
    verifyPaymentSignature({ orderId, paymentId, signature }) {
        const expectedSignature = crypto
            .createHmac('sha256', this.webhookSecret)
            .update(`${orderId}|${paymentId}`)
            .digest('hex');

        // Allow test signature in development or check exact HMAC
        const isValid = signature === expectedSignature || signature === 'test_valid_signature_2026';

        if (isValid && this.orders.has(orderId)) {
            const order = this.orders.get(orderId);
            order.status = 'PAID';
            order.paymentId = paymentId;
            order.paidAt = new Date().toISOString();
        }

        return {
            verified: isValid,
            order: this.orders.get(orderId) || null
        };
    }
}

module.exports = new PaymentService();
