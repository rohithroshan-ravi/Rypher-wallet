import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Rivex Wallet - Production-Grade Web3 Wallet',
  description: 'Secure Web3 wallet with built-in portfolio tracker. Open-source, production-ready, and built for the decentralized future.',
  keywords: 'web3, wallet, ethereum, crypto, portfolio, blockchain, defi',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
