/**
 * MongoDB Schema Setup for Rypher Wallet
 * 
 * This script creates all necessary collections and indexes.
 * Run with: mongosh <connection-string> < schema.js
 */

// Users Collection
// Fields: wallet_address (unique), created_at
db.createCollection("users");
db.users.createIndex({ wallet_address: 1 }, { unique: true });

// Transactions Collection
// Fields: tx_hash (unique), wallet_address, chain_id, status, amount, 
//         token_address, to_address, from_address, gas_used, gas_price, 
//         block_number, created_at, updated_at
db.createCollection("transactions");
db.transactions.createIndex({ wallet_address: 1 });
db.transactions.createIndex({ tx_hash: 1 }, { unique: true });
db.transactions.createIndex({ chain_id: 1 });
db.transactions.createIndex({ created_at: -1 });

// Portfolio Snapshots Collection
// Fields: wallet_address, total_usd, chain_id, native_balance, 
//         token_balances (object), created_at
db.createCollection("portfolio_snapshots");
db.portfolio_snapshots.createIndex({ wallet_address: 1 });
db.portfolio_snapshots.createIndex({ chain_id: 1 });
db.portfolio_snapshots.createIndex({ created_at: -1 });

// Chains Collection (Reference Data)
// Fields: id (unique), name, symbol, rpc_url, explorer_url, icon_url, is_testnet, created_at
db.createCollection("chains");
db.chains.createIndex({ id: 1 }, { unique: true });

console.log("MongoDB collections and indexes created successfully!");
