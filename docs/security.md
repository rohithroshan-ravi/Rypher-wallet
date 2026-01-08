# Security Model

## Threat Model

Rivex Wallet protects against:
- ✅ Keyloggers (client-side encryption)
- ✅ Server breaches (no keys on server)
- ✅ Man-in-the-middle (HTTPS everywhere)
- ✅ Phishing (user confirmation for transactions)
- ✅ Unauthorized access (password + auto-lock)

## Cryptographic Implementation

### Key Generation

**Mnemonic Generation**
\`\`\`typescript
// Uses ethers.js Wallet.createRandom()
const wallet = ethers.Wallet.createRandom();
const mnemonic = wallet.mnemonic.phrase; // BIP-39 compliant
\`\`\`

**HD Derivation**
\`\`\`typescript
// BIP-44 path: m/44'/60'/0'/0/{index}
const path = "m/44'/60'/0'/0/0";
const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic, undefined, path);
\`\`\`

### Encryption

**Algorithm**: AES-256-GCM (Galois/Counter Mode)
- **Key Size**: 256 bits
- **Authentication**: Built-in AEAD (Authenticated Encryption with Associated Data)
- **IV Size**: 96 bits (recommended for GCM)

**Key Derivation**: PBKDF2
- **Hash**: SHA-256
- **Iterations**: 100,000 (recommended by OWASP)
- **Salt**: 128 bits (randomly generated)

**Implementation**
\`\`\`typescript
// Web Crypto API (browser native)
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));

const key = await crypto.subtle.deriveKey(
  {
    name: 'PBKDF2',
    salt,
    iterations: 100000,
    hash: 'SHA-256',
  },
  passwordKey,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt', 'decrypt']
);

const encrypted = await crypto.subtle.encrypt(
  { name: 'AES-GCM', iv },
  key,
  privateKeyBytes
);
\`\`\`

## Storage Security

### Chrome Storage
\`\`\`json
{
  "encryptedWallets": [
    {
      "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      "encryptedPrivateKey": "base64...",
      "iv": "base64...",
      "salt": "base64...",
      "index": 0,
      "name": "Account 1"
    }
  ]
}
\`\`\`

**What's Stored**:
- ✅ Encrypted private key
- ✅ Encryption metadata (IV, salt)
- ✅ Wallet address (public)
- ❌ Plain text private key
- ❌ Password
- ❌ Mnemonic (shown once, never stored)

### Backend Storage (Supabase)

**What's Stored**:
- ✅ Transaction metadata
- ✅ Portfolio snapshots
- ✅ Wallet address (public)
- ❌ Private keys
- ❌ Passwords
- ❌ Mnemonics

## Access Control

### Auto-Lock
- **Default**: 15 minutes of inactivity
- **Configurable**: User can change timeout
- **Implementation**: Background worker alarm checks \`lastActivityTimestamp\`

### Password Requirements
\`\`\`typescript
validatePassword(password):
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
\`\`\`

### Session Management
- Password cached in background worker memory (not storage)
- Cleared on lock
- Never sent to backend

## Transaction Security

### Signing Flow
1. User initiates transaction in UI
2. Popup shows transaction preview
3. User confirms
4. Message sent to background worker
5. Background decrypts private key (in memory only)
6. Signs transaction with ethers.js
7. Broadcasts signed transaction
8. Clears decrypted key from memory

### What Users Confirm
- Recipient address
- Amount
- Gas fee estimate
- Network/chain

### DApp Permissions
- Connection requests require user approval
- Transaction signing requires user approval
- Message signing requires user approval

## Network Security

### HTTPS Everywhere
- Backend API: HTTPS only
- RPC nodes: HTTPS endpoints
- CoinGecko API: HTTPS

### CORS Policy
Backend restricts origins:
\`\`\`go
AllowOrigins: []string{
  "chrome-extension://*",
  "http://localhost:3000", // Dev only
}
\`\`\`

### Content Security Policy (CSP)
Extension manifest.json:
\`\`\`json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
\`\`\`

## Row Level Security (RLS)

Supabase enforces user data isolation:

\`\`\`sql
-- Users can only see their own transactions
CREATE POLICY "Users can view their own transactions"
    ON transactions FOR SELECT
    USING (wallet_address = current_user_address());

-- Users can only insert their own transactions  
CREATE POLICY "Users can insert their own transactions"
    ON transactions FOR INSERT
    WITH CHECK (wallet_address = current_user_address());
\`\`\`

## Best Practices Implemented

### ✅ OWASP Top 10
- **Injection**: Parameterized queries (Supabase)
- **Broken Authentication**: No password storage, encrypted keys
- **Sensitive Data Exposure**: Client-side encryption, HTTPS
- **XML External Entities**: N/A (no XML parsing)
- **Broken Access Control**: RLS policies
- **Security Misconfiguration**: Proper CORS, CSP
- **XSS**: React auto-escaping, CSP
- **Insecure Deserialization**: N/A
- **Using Components with Known Vulnerabilities**: Dependabot enabled
- **Insufficient Logging & Monitoring**: Server-side logging

### ✅ Browser Extension Security
- Manifest V3 (latest)
- Minimal permissions
- Content scripts isolated
- Background service worker (not persistent)

## Known Limitations

### ⚠️ Browser Security
- Extension can be uninstalled (user loses wallet if no backup)
- Chrome storage is not encrypted at rest by default
- Relies on OS-level security

### ⚠️ Phishing Risk
- Users must verify they're on correct website
- Extension cannot prevent all social engineering

### ⚠️ Client-Side Limitations
- JavaScript memory can theoretically be read by malicious extensions
- Mitigation: Decrypt keys only when needed, clear immediately

## Audit Recommendations

Before production with real funds:
1. **External Security Audit** - Smart contract security firm
2. **Penetration Testing** - Web application security
3. **Code Review** - Cryptographic implementation
4. **Bug Bounty Program** - Community-driven security testing

## Incident Response

In case of security breach:
1. Immediately notify users
2. Provide migration tools
3. Publish post-mortem
4. Implement fixes
5. Re-audit

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NIST Password Guidelines](https://pages.nist.gov/800-63-3/)
- [EIP-1193](https://eips.ethereum.org/EIPS/eip-1193)
- [BIP-39](https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki)
- [BIP-44](https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki)
