# API Documentation

Base URL: \`https://api.rivex-wallet.com/api/v1\`

## Authentication

Rivex API uses wallet-address based authentication via Supabase Auth.

**Headers:**
\`\`\`
Authorization: Bearer <supabase_jwt_token>
Content-Type: application/json
\`\`\`

## Standard Response Format

\`\`\`json
{
  "success": true,
  "data": { ... },
  "error": null,
  "message": "Optional message"
}
\`\`\`

## Endpoints

### Health Check

**GET** \`/health\`

Check API status.

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "rivex-api",
    "version": "1.0.0"
  }
}
\`\`\`

---

## Transactions

### Create Transaction

**POST** \`/transactions\`

Record a new transaction.

**Request Body:**
\`\`\`json
{
  "tx_hash": "0xabc123...",
  "wallet_address": "0x742d35Cc...",
  "chain_id": 1,
  "status": "pending",
  "amount": "1000000000000000000",
  "token_address": null,
  "to_address": "0x456def...",
  "from_address": "0x742d35Cc...",
  "gas_price": "50000000000"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "id": "uuid",
    "tx_hash": "0xabc123...",
    "wallet_address": "0x742d35Cc...",
    "chain_id": 1,
    "status": "pending",
    "created_at": "2024-01-08T12:00:00Z"
  }
}
\`\`\`

### Get Transactions

**GET** \`/transactions/:address\`

Get all transactions for a wallet address.

**Query Parameters:**
- \`page\` (optional): Page number, default 1
- \`limit\` (optional): Items per page, default 20
- \`chain_id\` (optional): Filter by chain
- \`status\` (optional): Filter by status

**Response:**
\`\`\`json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "tx_hash": "0xabc123...",
      "chain_id": 1,
      "status": "success",
      "amount": "1000000000000000000",
      "created_at": "2024-01-08T12:00:00Z"
    }
  ]
}
\`\`\`

### Get Transaction

**GET** \`/transactions/:address/:txHash\`

Get a specific transaction.

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "id": "uuid",
    "tx_hash": "0xabc123...",
    "wallet_address": "0x742d35Cc...",
    "chain_id": 1,
    "status": "success",
    "amount": "1000000000000000000",
    "token_address": null,
    "to_address": "0x456def...",
    "from_address": "0x742d35Cc...",
    "gas_used": "21000",
    "gas_price": "50000000000",
    "block_number": 18000000,
    "created_at": "2024-01-08T12:00:00Z",
    "updated_at": "2024-01-08T12:05:00Z"
  }
}
\`\`\`

### Update Transaction Status

**PUT** \`/transactions/:txHash/status\`

Update transaction status (called by backend polling job).

**Request Body:**
\`\`\`json
{
  "status": "success",
  "block_number": 18000000,
  "gas_used": "21000"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "tx_hash": "0xabc123...",
    "status": "success",
    "updated_at": "2024-01-08T12:05:00Z"
  }
}
\`\`\`

---

## Portfolio

### Get Portfolio

**GET** \`/portfolio/:address\`

Get portfolio summary for an address.

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "wallet_address": "0x742d35Cc...",
    "total_usd": 1234.56,
    "chains": [
      {
        "chain_id": 1,
        "chain_name": "Ethereum Mainnet",
        "total_usd": 1000.00,
        "native_balance": {
          "token": {
            "address": "0x0",
            "symbol": "ETH",
            "name": "Ethereum",
            "decimals": 18
          },
          "balance": "500000000000000000",
          "balance_formatted": "0.5",
          "balance_usd": 1000.00
        },
        "tokens": []
      }
    ],
    "last_updated": 1704715200
  }
}
\`\`\`

### Create Portfolio Snapshot

**POST** \`/portfolio/snapshot\`

Save a portfolio snapshot (for caching).

**Request Body:**
\`\`\`json
{
  "wallet_address": "0x742d35Cc...",
  "total_usd": 1234.56,
  "chain_id": 1,
  "native_balance": "500000000000000000",
  "token_balances": {
    "0xToken1...": "1000000000",
    "0xToken2...": "5000000"
  }
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "id": "uuid",
    "wallet_address": "0x742d35Cc...",
    "created_at": "2024-01-08T12:00:00Z"
  }
}
\`\`\`

---

## Prices

### Get Native Token Price

**GET** \`/prices/native/:symbol\`

Get price for native token (ETH, MATIC, BNB, etc.).

**Example:** \`/prices/native/ETH\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "token_address": "0x0",
    "symbol": "ETH",
    "price_usd": 2000.50,
    "price_change_24h": 2.5,
    "last_updated": "2024-01-08T12:00:00Z"
  }
}
\`\`\`

### Get Token Price

**GET** \`/prices/token/:chainId/:address\`

Get price for ERC20 token.

**Example:** \`/prices/token/1/0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "token_address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    "symbol": "USDC",
    "price_usd": 1.00,
    "price_change_24h": 0.1,
    "last_updated": "2024-01-08T12:00:00Z"
  }
}
\`\`\`

### Get Multiple Token Prices

**POST** \`/prices/tokens\`

Get prices for multiple tokens (more efficient).

**Request Body:**
\`\`\`json
{
  "chain_id": 1,
  "addresses": [
    "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    "0xdAC17F958D2ee523a2206206994597C13D831ec7"
  ]
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": [
    {
      "token_address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "symbol": "USDC",
      "price_usd": 1.00,
      "price_change_24h": 0.1
    },
    {
      "token_address": "0xdAC17F958D2ee523a2206206994597C13D831ec7",
      "symbol": "USDT",
      "price_usd": 1.00,
      "price_change_24h": -0.05
    }
  ]
}
\`\`\`

---

## Error Responses

**400 Bad Request**
\`\`\`json
{
  "success": false,
  "error": "Invalid request body"
}
\`\`\`

**401 Unauthorized**
\`\`\`json
{
  "success": false,
  "error": "Unauthorized - invalid or missing token"
}
\`\`\`

**404 Not Found**
\`\`\`json
{
  "success": false,
  "error": "Resource not found"
}
\`\`\`

**500 Internal Server Error**
\`\`\`json
{
  "success": false,
  "error": "Internal server error"
}
\`\`\`

---

## Rate Limiting

- **Default**: 100 requests per minute per IP
- **Headers**: 
  - \`X-RateLimit-Limit\`
  - \`X-RateLimit-Remaining\`
  - \`X-RateLimit-Reset\`

---

## Development

### Local Setup

1. Copy \`.env.example\` to \`.env\`
2. Fill in Supabase credentials
3. Run: \`go run cmd/server/main.go\`
4. API available at \`http://localhost:8080\`

### Testing

\`\`\`bash
# Health check
curl http://localhost:8080/api/v1/health

# Create transaction
curl -X POST http://localhost:8080/api/v1/transactions \\
  -H "Content-Type: application/json" \\
  -d '{"tx_hash":"0xabc","wallet_address":"0x123","chain_id":1,"status":"pending"}'
\`\`\`
