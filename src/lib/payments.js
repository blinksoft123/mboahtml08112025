/**
 * Payments Service - Stripe Integration
 * Handles transactions, commission tracking, and verified seller system
 */

import { getSupabase } from '../config/supabase.js';

class PaymentsService {
    constructor() {
        this.supabase = null;
        this.stripeApiKey = import.meta.env?.VITE_STRIPE_PUBLIC_KEY || '';
        this.commissionRate = 0.05; // 5% commission
        this.minSellerVerificationAmount = 50000; // XAF (Cameroon currency)
    }

    init() {
        this.supabase = getSupabase();
    }

    /**
     * Create a payment intent for a transaction
     */
    async createPaymentIntent(adId, buyerId, amount, description = '') {
        try {
            this.init();

            // Validate amount
            if (!amount || amount < 100) {
                throw new Error('Amount must be at least 100 XAF');
            }

            // Get ad and seller info
            const { data: ad } = await this.supabase
                .from('ads')
                .select('*, profiles(id, full_name, email)')
                .eq('id', adId)
                .single();

            if (!ad) throw new Error('Ad not found');

            const sellerId = ad.user_id;

            // Calculate commission
            const commission = Math.round(amount * this.commissionRate);
            const sellerAmount = amount - commission;

            // Create payment record
            const { data: payment, error: paymentError } = await this.supabase
                .from('payments')
                .insert({
                    ad_id: adId,
                    buyer_id: buyerId,
                    seller_id: sellerId,
                    amount: amount,
                    commission: commission,
                    seller_amount: sellerAmount,
                    status: 'pending',
                    description: description || ad.title,
                    currency: 'XAF'
                })
                .select()
                .single();

            if (paymentError) throw paymentError;

            return {
                success: true,
                paymentId: payment.id,
                amount: amount,
                commission: commission,
                sellerAmount: sellerAmount,
                clientSecret: payment.stripe_client_secret || null
            };
        } catch (error) {
            console.error('Error creating payment intent:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Confirm payment and update transaction status
     */
    async confirmPayment(paymentId, stripePaymentId) {
        try {
            this.init();

            // Update payment status
            const { data: payment, error: updateError } = await this.supabase
                .from('payments')
                .update({
                    status: 'completed',
                    stripe_payment_id: stripePaymentId,
                    completed_at: new Date().toISOString()
                })
                .eq('id', paymentId)
                .select()
                .single();

            if (updateError) throw updateError;

            // Create transaction record for seller
            await this.supabase
                .from('transactions')
                .insert({
                    payment_id: paymentId,
                    seller_id: payment.seller_id,
                    amount: payment.seller_amount,
                    type: 'sale',
                    status: 'completed',
                    description: `Sale: ${payment.description}`
                });

            // Update ad status to sold
            await this.supabase
                .from('ads')
                .update({ status: 'sold' })
                .eq('id', payment.ad_id);

            // Check if seller qualifies for verification
            await this.checkSellerVerification(payment.seller_id);

            return { success: true, payment };
        } catch (error) {
            console.error('Error confirming payment:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Handle failed payment
     */
    async failPayment(paymentId, reason = '') {
        try {
            this.init();

            const { error } = await this.supabase
                .from('payments')
                .update({
                    status: 'failed',
                    failure_reason: reason
                })
                .eq('id', paymentId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error failing payment:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get payment history for user
     */
    async getPaymentHistory(userId, type = 'all') {
        try {
            this.init();

            let query = this.supabase.from('payments').select('*');

            if (type === 'purchases') {
                query = query.eq('buyer_id', userId);
            } else if (type === 'sales') {
                query = query.eq('seller_id', userId);
            } else {
                query = query.or(`buyer_id.eq.${userId},seller_id.eq.${userId}`);
            }

            const { data, error } = await query.order('created_at', { ascending: false });

            if (error) throw error;
            return { success: true, payments: data || [] };
        } catch (error) {
            console.error('Error getting payment history:', error);
            return { success: false, payments: [], error: error.message };
        }
    }

    /**
     * Get seller revenue stats
     */
    async getSellerStats(sellerId) {
        try {
            this.init();

            // Get all completed payments
            const { data: payments } = await this.supabase
                .from('payments')
                .select('*')
                .eq('seller_id', sellerId)
                .eq('status', 'completed');

            const totalSales = payments?.reduce((sum, p) => sum + p.seller_amount, 0) || 0;
            const totalCommission = payments?.reduce((sum, p) => sum + p.commission, 0) || 0;
            const salesCount = payments?.length || 0;

            // Get pending transactions
            const { data: pendingTransactions } = await this.supabase
                .from('transactions')
                .select('*')
                .eq('seller_id', sellerId)
                .eq('status', 'pending');

            const pendingAmount = pendingTransactions?.reduce((sum, t) => sum + t.amount, 0) || 0;

            return {
                success: true,
                stats: {
                    totalSales,
                    totalCommission,
                    salesCount,
                    pendingAmount,
                    averageOrderValue: salesCount > 0 ? Math.round(totalSales / salesCount) : 0
                }
            };
        } catch (error) {
            console.error('Error getting seller stats:', error);
            return { success: false, stats: {}, error: error.message };
        }
    }

    /**
     * Check and grant seller verification if threshold met
     */
    async checkSellerVerification(sellerId) {
        try {
            this.init();

            const { data: profile } = await this.supabase
                .from('profiles')
                .select('is_verified, verified_at')
                .eq('id', sellerId)
                .single();

            // Skip if already verified
            if (profile?.is_verified) return { verified: true };

            // Get seller total sales
            const { data: payments } = await this.supabase
                .from('payments')
                .select('seller_amount')
                .eq('seller_id', sellerId)
                .eq('status', 'completed');

            const totalSales = payments?.reduce((sum, p) => sum + p.seller_amount, 0) || 0;

            // Grant verification if threshold met
            if (totalSales >= this.minSellerVerificationAmount) {
                await this.supabase
                    .from('profiles')
                    .update({
                        is_verified: true,
                        verified_at: new Date().toISOString(),
                        verification_type: 'seller'
                    })
                    .eq('id', sellerId);

                return { verified: true, newVerification: true };
            }

            return { verified: false, progress: totalSales / this.minSellerVerificationAmount };
        } catch (error) {
            console.error('Error checking seller verification:', error);
            return { verified: false, error: error.message };
        }
    }

    /**
     * Withdraw seller earnings
     */
    async withdrawEarnings(sellerId, amount) {
        try {
            this.init();

            if (amount < 5000) {
                throw new Error('Minimum withdrawal is 5000 XAF');
            }

            // Get available balance
            const { data: transactions } = await this.supabase
                .from('transactions')
                .select('amount')
                .eq('seller_id', sellerId)
                .eq('status', 'completed')
                .eq('type', 'sale');

            const availableBalance = transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;

            if (amount > availableBalance) {
                throw new Error(`Insufficient balance. Available: ${availableBalance} XAF`);
            }

            // Create withdrawal transaction
            const { data: withdrawal, error } = await this.supabase
                .from('transactions')
                .insert({
                    seller_id: sellerId,
                    amount: -amount,
                    type: 'withdrawal',
                    status: 'pending',
                    description: 'Withdrawal request'
                })
                .select()
                .single();

            if (error) throw error;

            return { success: true, withdrawal };
        } catch (error) {
            console.error('Error withdrawing earnings:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Process refund
     */
    async processRefund(paymentId, reason = '') {
        try {
            this.init();

            // Get original payment
            const { data: payment } = await this.supabase
                .from('payments')
                .select('*')
                .eq('id', paymentId)
                .single();

            if (!payment || payment.status !== 'completed') {
                throw new Error('Only completed payments can be refunded');
            }

            // Create refund transaction
            const { data: refund, error } = await this.supabase
                .from('transactions')
                .insert({
                    payment_id: paymentId,
                    seller_id: payment.seller_id,
                    buyer_id: payment.buyer_id,
                    amount: -payment.seller_amount,
                    type: 'refund',
                    status: 'pending',
                    description: `Refund: ${reason}`
                })
                .select()
                .single();

            if (error) throw error;

            // Update payment status
            await this.supabase
                .from('payments')
                .update({ status: 'refunded' })
                .eq('id', paymentId);

            return { success: true, refund };
        } catch (error) {
            console.error('Error processing refund:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get stripe publishable key for frontend
     */
    getStripePublicKey() {
        return this.stripeApiKey;
    }

    /**
     * Validate payment amount (XAF)
     */
    isValidAmount(amount) {
        return amount && amount >= 100 && amount <= 10000000; // Max 10M XAF
    }

    /**
     * Format currency for display
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('fr-CM', {
            style: 'currency',
            currency: 'XAF',
            minimumFractionDigits: 0
        }).format(amount);
    }
}

// Singleton instance
const paymentsService = new PaymentsService();

export { paymentsService };
