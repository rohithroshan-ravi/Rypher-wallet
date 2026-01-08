import { Chain } from '@rivex/types';

/**
 * Supported blockchain networks
 * Using public RPC endpoints - should be rate-limited on backend
 */
export const CHAINS: Record<number, Chain> = {
  1: {
    id: 1,
    name: 'Ethereum Mainnet',
    symbol: 'ETH',
    rpcUrl: 'https://eth.llamarpc.com',
    explorerUrl: 'https://etherscan.io',
    iconUrl: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
    isTestnet: false,
  },
  137: {
    id: 137,
    name: 'Polygon',
    symbol: 'MATIC',
    rpcUrl: 'https://polygon-rpc.com',
    explorerUrl: 'https://polygonscan.com',
    iconUrl: 'https://cryptologos.cc/logos/polygon-matic-logo.png',
    isTestnet: false,
  },
  56: {
    id: 56,
    name: 'BNB Smart Chain',
    symbol: 'BNB',
    rpcUrl: 'https://bsc-dataseed.binance.org',
    explorerUrl: 'https://bscscan.com',
    iconUrl: 'https://cryptologos.cc/logos/bnb-bnb-logo.png',
    isTestnet: false,
  },
  42161: {
    id: 42161,
    name: 'Arbitrum One',
    symbol: 'ETH',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    explorerUrl: 'https://arbiscan.io',
    iconUrl: 'https://cryptologos.cc/logos/arbitrum-arb-logo.png',
    isTestnet: false,
  },
  10: {
    id: 10,
    name: 'Optimism',
    symbol: 'ETH',
    rpcUrl: 'https://mainnet.optimism.io',
    explorerUrl: 'https://optimistic.etherscan.io',
    iconUrl: 'https://cryptologos.cc/logos/optimism-ethereum-op-logo.png',
    isTestnet: false,
  },
  43114: {
    id: 43114,
    name: 'Avalanche C-Chain',
    symbol: 'AVAX',
    rpcUrl: 'https://api.avax.network/ext/bc/C/rpc',
    explorerUrl: 'https://snowtrace.io',
    iconUrl: 'https://cryptologos.cc/logos/avalanche-avax-logo.png',
    isTestnet: false,
  },
  // Testnets
  11155111: {
    id: 11155111,
    name: 'Sepolia Testnet',
    symbol: 'ETH',
    rpcUrl: 'https://rpc.sepolia.org',
    explorerUrl: 'https://sepolia.etherscan.io',
    isTestnet: true,
  },
  80001: {
    id: 80001,
    name: 'Mumbai Testnet',
    symbol: 'MATIC',
    rpcUrl: 'https://rpc-mumbai.maticvigil.com',
    explorerUrl: 'https://mumbai.polygonscan.com',
    isTestnet: true,
  },
};

export const DEFAULT_CHAIN_ID = 1;

export const getChainById = (chainId: number): Chain | undefined => {
  return CHAINS[chainId];
};

export const getAllChains = (): Chain[] => {
  return Object.values(CHAINS);
};

export const getMainnetChains = (): Chain[] => {
  return Object.values(CHAINS).filter((chain) => !chain.isTestnet);
};

export const getTestnetChains = (): Chain[] => {
  return Object.values(CHAINS).filter((chain) => chain.isTestnet);
};

export const isChainSupported = (chainId: number): boolean => {
  return chainId in CHAINS;
};
