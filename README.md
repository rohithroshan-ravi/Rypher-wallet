# Rivex Wallet

> Production-grade Web3 wallet with built-in portfolio tracker

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![Go](https://img.shields.io/badge/Go-1.21-00ADD8)](https://golang.org/)
[![React](https://img.shields.io/badge/React-18.2-61DAFB)](https://reactjs.org/)

## 🎯 Overview

Rivex is a production-ready Web3 wallet that prioritizes security, user experience, and developer experience. Built as a monorepo with shared packages, it includes:

- **Browser Extension** - Chrome Extension (Manifest V3) with full DApp support
- **Portfolio Tracker** - Real-time multi-chain portfolio tracking built-in
- **Public Website** - Marketing site built with Next.js
- **Backend API** - Go REST API with Supabase PostgreSQL

## ✨ Key Features

### Security First
- **Client-side encryption** - AES-256-GCM with PBKDF2 key derivation
- **No backend key storage** - Private keys never leave your device
- **Auto-lock** - Configurable inactivity timeout
- **Secure message passing** - Background service worker architecture

### Built-in Portfolio
- Multi-chain support (Ethereum, Polygon, BSC, Arbitrum, Optimism, Avalanche)
- Real-time price tracking via CoinGecko
- Native + ERC20 token balances
- 24h price change indicators

### Developer Experience
- **Monorepo structure** - Shared packages for maximum code reuse
- **TypeScript** - Full type safety across frontend packages
- **Clean architecture** - Separation of concerns in backend
- **Production-ready** - Error handling, logging, rate limiting

## 🏗️ Architecture

\`\`\`
wallet/
├─ apps/
│  ├─ website/        # Next.js public website
│  ├─ extension/      # Chrome Extension (Manifest V3)
│  └─ api/            # Go backend (Echo framework)
├─ packages/
│  ├─ ui/             # Shared React components + Tailwind
│  ├─ chain/          # Chain configs & RPC helpers
│  ├─ crypto/         # Encryption & keyring (client-side only)
│  ├─ portfolio/      # Portfolio calculation logic
│  └─ types/          # Shared TypeScript types
└─ docs/
   ├─ architecture.md
   ├─ security.md
   └─ api.md
\`\`\`

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- Go 1.21+
- Supabase account (free tier works)

### Installation

1. **Clone and install dependencies:**

\`\`\`bash
git clone https://github.com/your-org/rivex-wallet.git
cd rivex-wallet
npm install
\`\`\`

2. **Set up Supabase:**

- Create a new Supabase project
- Run the SQL schema from \`apps/api/supabase/schema.sql\`
- Copy your project URL and API keys

3. **Configure environment:**

\`\`\`bash
# Backend
cd apps/api
cp .env.example .env
# Edit .env with your Supabase credentials
\`\`\`

4. **Start development:**

\`\`\`bash
# Terminal 1 - Website
npm run dev:website

# Terminal 2 - Extension
npm run dev:extension

# Terminal 3 - API
npm run dev:api
\`\`\`

### Load Extension in Chrome

1. Build the extension: \`npm run build:extension\`
2. Open Chrome and go to \`chrome://extensions/\`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select \`apps/extension/dist\` folder

## 📦 Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **ethers.js v6** - Ethereum interaction
- **Vite** - Build tool
- **Next.js 14** - Website framework

### Backend
- **Go 1.21** - Server language
- **Echo** - Web framework
- **Supabase** - PostgreSQL database + Auth
- **Clean Architecture** - Handlers → Services → Repository

### Infrastructure
- **Chrome Extension Manifest V3** - Browser extension platform
- **Supabase** - Cloud PostgreSQL with Row Level Security
- **CoinGecko API** - Price data (free tier)

## 🔐 Security Model

### Key Management
1. **Wallet Creation/Import** - Happens in extension background worker
2. **Encryption** - Private key encrypted with user password (AES-256-GCM + PBKDF2)
3. **Storage** - Encrypted vault stored in Chrome local storage
4. **Unlocking** - User enters password → decrypt in memory → auto-lock after inactivity
5. **Signing** - All transaction signing happens in background worker

### What Backend Stores
- ✅ Transaction metadata (hash, status, amount, addresses)
- ✅ Portfolio snapshots (cached balances)
- ✅ Chain configurations
- ❌ Private keys (NEVER)
- ❌ Mnemonics (NEVER)
- ❌ Passwords (NEVER)

See [docs/security.md](docs/security.md) for detailed security documentation.

## 📖 Documentation

- [Architecture Overview](docs/architecture.md)
- [Security Model](docs/security.md)
- [API Documentation](docs/api.md)
- [Extension Development](docs/extension.md)

## 🛠️ Development

### Commands

\`\`\`bash
# Development
npm run dev:website      # Start Next.js dev server
npm run dev:extension    # Start extension dev build
npm run dev:api          # Start Go API server

# Build
npm run build:website    # Build website for production
npm run build:extension  # Build extension for production
npm run build:api        # Build Go binary
npm run build:all        # Build everything

# Type checking
npm run type-check       # Check types in all workspaces

# Linting
npm run lint             # Lint all workspaces
\`\`\`

### Project Structure

- **Shared packages** - Located in \`packages/\`, imported via \`@rivex/*\`
- **Apps** - Independent applications in \`apps/\`
- **Monorepo** - npm workspaces for dependency management

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) before submitting a PR.

1. Fork the repository
2. Create your feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [MetaMask](https://metamask.io/) - Inspiration for provider API
- [ethers.js](https://ethers.org/) - Ethereum library
- [CoinGecko](https://www.coingecko.com/) - Price data
- [Supabase](https://supabase.com/) - Backend infrastructure

## ⚠️ Disclaimer

This is a production-grade implementation but should be audited before handling real funds. Use at your own risk.

## 📧 Contact

- Website: [https://rivex-wallet.com](https://rivex-wallet.com)
- GitHub: [@rivex-wallet](https://github.com/rivex-wallet)
- Twitter: [@RivexWallet](https://twitter.com/RivexWallet)

---

Made with ❤️ by the Rivex team
