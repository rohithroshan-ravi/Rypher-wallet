import { Button, Card } from '@rivex/ui';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600">
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:32px_32px]" />
        
        <nav className="relative container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">🔐</span>
              </div>
              <span className="text-2xl font-bold text-white">Rivex</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="https://github.com/rivex-wallet"
                target="_blank"
                className="text-white hover:text-white/80 transition-colors"
              >
                GitHub
              </Link>
              <Button variant="outline" className="border-white text-white hover:bg-white/10">
                Install Extension
              </Button>
            </div>
          </div>
        </nav>

        <div className="relative container mx-auto px-6 py-20 lg:py-32">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl lg:text-7xl font-bold text-white mb-6">
              Your Secure Gateway to Web3
            </h1>
            <p className="text-xl lg:text-2xl text-white/90 mb-8">
              Production-grade wallet with built-in portfolio tracking. Open-source, secure, and built for the decentralized future.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-white text-primary-600 hover:bg-gray-100">
                Install Extension
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                View Documentation
              </Button>
            </div>
          </div>
        </div>

        <div className="relative pb-20">
          <div className="container mx-auto px-6">
            <div className="max-w-5xl mx-auto">
              <div className="relative bg-white/10 backdrop-blur-lg rounded-2xl p-2 shadow-2xl">
                <div className="aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
                  <span className="text-6xl">🖼️</span>
                  <p className="text-white ml-4">Screenshot Placeholder</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything You Need for Web3
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Rivex combines wallet functionality, portfolio tracking, and security in one seamless experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card padding="lg" hoverable>
              <div className="text-4xl mb-4">🔐</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Secure by Design</h3>
              <p className="text-gray-600">
                Client-side encryption with AES-256. Your private keys never leave your device.
              </p>
            </Card>

            <Card padding="lg" hoverable>
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Built-in Portfolio</h3>
              <p className="text-gray-600">
                Track your assets across multiple chains. Real-time prices from CoinGecko.
              </p>
            </Card>

            <Card padding="lg" hoverable>
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Multi-Chain Support</h3>
              <p className="text-gray-600">
                Support for Ethereum, Polygon, BSC, Arbitrum, Optimism, and Avalanche.
              </p>
            </Card>

            <Card padding="lg" hoverable>
              <div className="text-4xl mb-4">🔄</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">DApp Compatible</h3>
              <p className="text-gray-600">
                EIP-1193 compatible provider. Works with all your favorite DApps.
              </p>
            </Card>

            <Card padding="lg" hoverable>
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Beautiful UX</h3>
              <p className="text-gray-600">
                Clean, modern interface built with React and Tailwind CSS.
              </p>
            </Card>

            <Card padding="lg" hoverable>
              <div className="text-4xl mb-4">🌐</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Open Source</h3>
              <p className="text-gray-600">
                Fully open-source. Audit the code, contribute, or fork it.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Production-Grade Architecture
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built with modern technologies and best practices for security, scalability, and maintainability
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <Card padding="lg">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Frontend</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center gap-2">
                      <span className="text-primary-600">✓</span>
                      React + TypeScript
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary-600">✓</span>
                      Tailwind CSS
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary-600">✓</span>
                      Zustand for State Management
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary-600">✓</span>
                      ethers.js v6
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary-600">✓</span>
                      Chrome Extension Manifest V3
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Backend</h3>
                  <ul className="space-y-2 text-gray-600">
                    <li className="flex items-center gap-2">
                      <span className="text-secondary-600">✓</span>
                      Go + Echo Framework
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-secondary-600">✓</span>
                      Clean Architecture
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-secondary-600">✓</span>
                      Supabase PostgreSQL
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-secondary-600">✓</span>
                      Row Level Security
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-secondary-600">✓</span>
                      REST APIs
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Security First</h4>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>• Private keys encrypted with AES-256-GCM + PBKDF2</li>
                  <li>• All signing happens client-side</li>
                  <li>• Backend stores only transaction metadata</li>
                  <li>• Auto-lock after inactivity</li>
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Monorepo Structure
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Organized codebase with shared packages for maximum code reuse
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Card padding="lg">
              <pre className="text-sm text-gray-700 overflow-x-auto">
{`wallet/
├─ apps/
│  ├─ website/        # Public home (Next.js)
│  ├─ extension/      # Browser extension (React)
│  └─ api/            # Backend (Go + Echo)
├─ packages/
│  ├─ ui/             # Shared UI components
│  ├─ chain/          # Chain configs & RPC
│  ├─ crypto/         # Encryption & keyring
│  ├─ portfolio/      # Portfolio calculations
│  └─ types/          # TypeScript types
└─ docs/
   ├─ architecture.md
   ├─ security.md
   └─ api.md`}
              </pre>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-secondary-600">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Install the extension and start exploring the decentralized web securely
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-primary-600 hover:bg-gray-100">
              Install Extension
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
              View on GitHub
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                  <span className="text-xl">🔐</span>
                </div>
                <span className="text-xl font-bold">Rivex</span>
              </div>
              <p className="text-gray-400 text-sm">
                Production-grade Web3 wallet with built-in portfolio tracker
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#features" className="hover:text-white">Features</Link></li>
                <li><Link href="#architecture" className="hover:text-white">Architecture</Link></li>
                <li><Link href="#" className="hover:text-white">Documentation</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Community</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#" className="hover:text-white">GitHub</Link></li>
                <li><Link href="#" className="hover:text-white">Discord</Link></li>
                <li><Link href="#" className="hover:text-white">Twitter</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="#" className="hover:text-white">Privacy</Link></li>
                <li><Link href="#" className="hover:text-white">Terms</Link></li>
                <li><Link href="#" className="hover:text-white">License</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} Rivex Wallet. Open source under MIT License.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
