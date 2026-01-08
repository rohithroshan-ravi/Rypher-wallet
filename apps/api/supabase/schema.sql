-- Supabase Schema for Rivex Wallet
-- Run these SQL commands in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
    wallet_address TEXT PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view their own data"
    ON users FOR SELECT
    USING (wallet_address = current_setting('request.jwt.claims')::json->>'wallet_address');

-- Transactions table
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tx_hash TEXT UNIQUE NOT NULL,
    wallet_address TEXT NOT NULL REFERENCES users(wallet_address),
    chain_id INTEGER NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'success', 'failed')),
    amount TEXT NOT NULL,
    token_address TEXT,
    to_address TEXT NOT NULL,
    from_address TEXT NOT NULL,
    gas_used TEXT,
    gas_price TEXT,
    block_number INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for transactions
CREATE POLICY "Users can view their own transactions"
    ON transactions FOR SELECT
    USING (wallet_address = current_setting('request.jwt.claims')::json->>'wallet_address');

CREATE POLICY "Users can insert their own transactions"
    ON transactions FOR INSERT
    WITH CHECK (wallet_address = current_setting('request.jwt.claims')::json->>'wallet_address');

CREATE POLICY "Users can update their own transactions"
    ON transactions FOR UPDATE
    USING (wallet_address = current_setting('request.jwt.claims')::json->>'wallet_address');

-- Indexes for transactions
CREATE INDEX idx_transactions_wallet_address ON transactions(wallet_address);
CREATE INDEX idx_transactions_tx_hash ON transactions(tx_hash);
CREATE INDEX idx_transactions_chain_id ON transactions(chain_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);

-- Portfolio snapshots table
CREATE TABLE portfolio_snapshots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wallet_address TEXT NOT NULL REFERENCES users(wallet_address),
    total_usd NUMERIC(20, 2) NOT NULL DEFAULT 0,
    chain_id INTEGER NOT NULL,
    native_balance TEXT NOT NULL DEFAULT '0',
    token_balances JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE portfolio_snapshots ENABLE ROW LEVEL SECURITY;

-- RLS Policies for portfolio_snapshots
CREATE POLICY "Users can view their own snapshots"
    ON portfolio_snapshots FOR SELECT
    USING (wallet_address = current_setting('request.jwt.claims')::json->>'wallet_address');

CREATE POLICY "Users can insert their own snapshots"
    ON portfolio_snapshots FOR INSERT
    WITH CHECK (wallet_address = current_setting('request.jwt.claims')::json->>'wallet_address');

-- Indexes for portfolio_snapshots
CREATE INDEX idx_portfolio_snapshots_wallet_address ON portfolio_snapshots(wallet_address);
CREATE INDEX idx_portfolio_snapshots_chain_id ON portfolio_snapshots(chain_id);
CREATE INDEX idx_portfolio_snapshots_created_at ON portfolio_snapshots(created_at DESC);

-- Chains table (reference data)
CREATE TABLE chains (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    symbol TEXT NOT NULL,
    rpc_url TEXT NOT NULL,
    explorer_url TEXT NOT NULL,
    icon_url TEXT,
    is_testnet BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default chains
INSERT INTO chains (id, name, symbol, rpc_url, explorer_url, is_testnet) VALUES
(1, 'Ethereum Mainnet', 'ETH', 'https://eth.llamarpc.com', 'https://etherscan.io', false),
(137, 'Polygon', 'MATIC', 'https://polygon-rpc.com', 'https://polygonscan.com', false),
(56, 'BNB Smart Chain', 'BNB', 'https://bsc-dataseed.binance.org', 'https://bscscan.com', false),
(42161, 'Arbitrum One', 'ETH', 'https://arb1.arbitrum.io/rpc', 'https://arbiscan.io', false),
(10, 'Optimism', 'ETH', 'https://mainnet.optimism.io', 'https://optimistic.etherscan.io', false),
(43114, 'Avalanche C-Chain', 'AVAX', 'https://api.avax.network/ext/bc/C/rpc', 'https://snowtrace.io', false),
(11155111, 'Sepolia Testnet', 'ETH', 'https://rpc.sepolia.org', 'https://sepolia.etherscan.io', true),
(80001, 'Mumbai Testnet', 'MATIC', 'https://rpc-mumbai.maticvigil.com', 'https://mumbai.polygonscan.com', true);

-- Chains table is public read-only
ALTER TABLE chains ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read chains"
    ON chains FOR SELECT
    TO public
    USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for transactions
CREATE TRIGGER update_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Views for analytics (optional)
CREATE VIEW transaction_stats AS
SELECT 
    wallet_address,
    chain_id,
    status,
    COUNT(*) as count,
    SUM(amount::numeric) as total_amount
FROM transactions
GROUP BY wallet_address, chain_id, status;
