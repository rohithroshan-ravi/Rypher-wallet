# Architecture Overview

## System Architecture

Rivex Wallet follows a **client-heavy, server-light** architecture where all cryptographic operations happen on the client, and the backend serves as a metadata store and API gateway.

## Component Diagram

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                     Browser Extension                        │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────┐  │
│  │   Popup    │  │ Background │  │  Content Script      │  │
│  │     UI     │◄─┤  Service   ├──┤  (window.ethereum)   │  │
│  │  (React)   │  │   Worker   │  └──────────────────────┘  │
│  └────────────┘  └────────────┘           │                 │
└──────────┬──────────────┬──────────────────┼─────────────────┘
           │              │                  │
           │              │                  │ EIP-1193
           │              │                  ▼
           │              │          ┌──────────────┐
           │              │          │    DApps     │
           │              │          │  (Uniswap,   │
           │              │          │  OpenSea,    │
           │              │          │  etc.)       │
           │              │          └──────────────┘
           │              │
           │              │ REST API
           ▼              ▼
    ┌─────────────────────────────┐
    │      Backend API (Go)        │
    │  ┌────────┐  ┌──────────┐   │
    │  │Handlers│→ │ Services │   │
    │  └────────┘  └──────────┘   │
    │       │           │          │
    │       ▼           ▼          │
    │  ┌──────────────────────┐   │
    │  │    Repository        │   │
    │  └──────────────────────┘   │
    └──────────┬───────────────────┘
               │
               ▼
    ┌─────────────────────┐
    │   Supabase          │
    │   (PostgreSQL)      │
    │   + RLS             │
    └─────────────────────┘
               │
               ▼
    ┌─────────────────────┐
    │  Public RPC Nodes   │
    │  (Ethereum,         │
    │  Polygon, etc.)     │
    └─────────────────────┘
\`\`\`

## Extension Architecture

### 1. Popup UI (React)
- **Purpose**: User-facing interface
- **Tech**: React 18 + TypeScript + Tailwind CSS
- **State**: Zustand for local state management
- **Communication**: Message passing to background worker

### 2. Background Service Worker
- **Purpose**: Core wallet logic, key management, signing
- **Responsibilities**:
  - Encrypted key storage (Chrome storage API)
  - Transaction signing
  - Message routing between popup and content scripts
  - Auto-lock timer
- **Security**: Keys decrypted only in memory, never persisted unencrypted

### 3. Content Script (Injector)
- **Purpose**: Inject provider into page context
- **Responsibilities**:
  - Creates \`window.ethereum\` object
  - EIP-1193 compatible provider
  - Forwards requests to background worker

### 4. Provider (window.ethereum)
- **Purpose**: DApp communication interface
- **Standards**: EIP-1193, MetaMask-compatible
- **Methods**: \`request()\`, \`send()\`, \`sendAsync()\`, \`enable()\`

## Backend Architecture

### Clean Architecture Layers

\`\`\`
Handlers (HTTP)
    ↓
Services (Business Logic)
    ↓
Repository (Data Access)
    ↓
Database (Supabase)
\`\`\`

### API Endpoints

**Transactions**
- \`POST /api/v1/transactions\` - Create transaction record
- \`GET /api/v1/transactions/:address\` - Get user transactions
- \`PUT /api/v1/transactions/:txHash/status\` - Update tx status

**Portfolio**
- \`GET /api/v1/portfolio/:address\` - Get portfolio summary
- \`POST /api/v1/portfolio/snapshot\` - Create portfolio snapshot

**Prices**
- \`GET /api/v1/prices/native/:symbol\` - Get native token price
- \`GET /api/v1/prices/token/:chainId/:address\` - Get ERC20 price

### Database Schema

**users**
- wallet_address (PK)
- created_at

**transactions**
- id (UUID)
- tx_hash (unique)
- wallet_address (FK)
- chain_id
- status (pending/success/failed)
- amount, token_address, to_address, from_address
- gas_used, gas_price, block_number
- created_at, updated_at

**portfolio_snapshots**
- id (UUID)
- wallet_address (FK)
- total_usd
- chain_id
- native_balance
- token_balances (JSONB)
- created_at

**chains** (reference data)
- id (PK)
- name, symbol, rpc_url, explorer_url
- is_testnet

## Data Flow

### Wallet Creation Flow
1. User enters password in UI
2. Popup sends CREATE_WALLET message to background
3. Background generates mnemonic + derives key
4. Background encrypts private key with password (AES-256)
5. Background stores encrypted vault in Chrome storage
6. Background returns wallet address + mnemonic to popup (once)
7. UI displays mnemonic for backup

### Transaction Flow
1. User initiates send in UI
2. Popup sends SEND_TRANSACTION message to background
3. Background retrieves encrypted private key from storage
4. Background decrypts private key using cached password
5. Background signs transaction with ethers.js
6. Background broadcasts signed tx to RPC node
7. Background saves tx metadata to backend API
8. Backend polls RPC for tx status updates
9. UI displays transaction status

### Portfolio Loading Flow
1. UI requests portfolio on mount
2. Frontend calls portfolio package functions
3. Portfolio package:
   - Fetches native balance from RPC
   - Fetches ERC20 balances from RPC
   - Fetches prices from CoinGecko
   - Calculates total value
4. Backend optionally caches portfolio snapshots
5. UI displays portfolio breakdown

## Security Considerations

### Encryption
- **Algorithm**: AES-256-GCM (authenticated encryption)
- **Key Derivation**: PBKDF2 with 100,000 iterations
- **Salt**: Randomly generated per wallet (128 bits)
- **IV**: Randomly generated per encryption (96 bits)

### Key Storage
- **Encrypted**: Private keys stored encrypted in Chrome storage
- **In-Memory**: Decrypted only when needed, cleared after use
- **Password**: Never stored, only used for key derivation

### Communication
- **Extension Internal**: Chrome message passing API
- **Backend API**: HTTPS only
- **RPC Nodes**: HTTPS endpoints

### Row Level Security (RLS)
Supabase policies ensure users can only access their own data:
\`\`\`sql
CREATE POLICY "Users can view their own transactions"
    ON transactions FOR SELECT
    USING (wallet_address = current_setting('request.jwt.claims')::json->>'wallet_address');
\`\`\`

## Scalability

### Frontend
- **Code Splitting**: React lazy loading for routes
- **Caching**: Portfolio data cached with TTL
- **Optimistic Updates**: UI updates before backend confirmation

### Backend
- **Rate Limiting**: Echo middleware limits requests
- **Caching**: Portfolio snapshots cached in DB
- **Connection Pooling**: Supabase handles connection management

### Future Improvements
- [ ] Redis for price caching
- [ ] WebSocket for real-time tx updates
- [ ] CDN for static assets
- [ ] Background jobs for tx status polling
