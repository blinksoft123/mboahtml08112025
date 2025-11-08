-- Create payments table for Stripe integration
CREATE TABLE payments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    ad_id UUID NOT NULL REFERENCES ads(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL, -- Amount in XAF
    commission INTEGER NOT NULL, -- Platform commission (5%)
    seller_amount INTEGER NOT NULL, -- Amount seller receives
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, completed, failed, refunded
    stripe_payment_id VARCHAR(255),
    stripe_client_secret VARCHAR(255),
    currency VARCHAR(3) NOT NULL DEFAULT 'XAF',
    description TEXT,
    failure_reason TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create transactions table for tracking all financial movements
CREATE TABLE transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    payment_id UUID REFERENCES payments(id) ON DELETE CASCADE,
    seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL, -- Can be negative for withdrawals/refunds
    type VARCHAR(20) NOT NULL, -- sale, withdrawal, refund, commission
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, completed, failed
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_payments_buyer ON payments(buyer_id);
CREATE INDEX idx_payments_seller ON payments(seller_id);
CREATE INDEX idx_payments_ad ON payments(ad_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_created ON payments(created_at DESC);

CREATE INDEX idx_transactions_seller ON transactions(seller_id);
CREATE INDEX idx_transactions_buyer ON transactions(buyer_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created ON transactions(created_at DESC);

-- Enable RLS
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for payments
-- Users can see their own payments
CREATE POLICY payments_select_own ON payments FOR SELECT
USING (auth.uid() = buyer_id OR auth.uid() = seller_id OR
       (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Only system can insert payments (via backend)
CREATE POLICY payments_insert_system ON payments FOR INSERT
WITH CHECK (false);

-- Only users can update their own payment status (via backend)
CREATE POLICY payments_update_own ON payments FOR UPDATE
USING (auth.uid() = buyer_id OR auth.uid() = seller_id OR
       (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin')
WITH CHECK (auth.uid() = buyer_id OR auth.uid() = seller_id OR
           (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- RLS Policies for transactions
-- Users can see their own transactions
CREATE POLICY transactions_select_own ON transactions FOR SELECT
USING (auth.uid() = seller_id OR auth.uid() = buyer_id OR
       (SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- System can insert transactions
CREATE POLICY transactions_insert_system ON transactions FOR INSERT
WITH CHECK (false);

-- Add verification columns to profiles if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'is_verified') THEN
        ALTER TABLE profiles ADD COLUMN is_verified BOOLEAN DEFAULT FALSE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'verified_at') THEN
        ALTER TABLE profiles ADD COLUMN verified_at TIMESTAMPTZ;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'profiles' AND column_name = 'verification_type') THEN
        ALTER TABLE profiles ADD COLUMN verification_type VARCHAR(20); -- seller, identity
    END IF;
END $$;

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER payments_update_timestamp
    BEFORE UPDATE ON payments
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER transactions_update_timestamp
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_timestamp();
