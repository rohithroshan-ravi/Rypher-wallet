// Wallet Types
export interface Wallet {
  address: string;
  publicKey: string;
  name?: string;
  index: number;
}

export interface EncryptedWallet {
  address: string;
  encryptedPrivateKey: string;
  iv: string;
  salt: string;
  index: number;
  name?: string;
}

export interface WalletState {
  isLocked: boolean;
  isInitialized: boolean;
  currentWallet: Wallet | null;
  wallets: Wallet[];
  autoLockMinutes: number;
  lastActivityTimestamp: number;
}

// Network/Chain Types
export interface Chain {
  id: number;
  name: string;
  symbol: string;
  rpcUrl: string;
  explorerUrl: string;
  iconUrl?: string;
  isTestnet: boolean;
}

export interface NetworkState {
  currentChainId: number;
  chains: Chain[];
}

// Token Types
export interface Token {
  address: string; // '0x0' for native token
  symbol: string;
  name: string;
  decimals: number;
  logoUrl?: string;
  chainId: number;
}

export interface TokenBalance {
  token: Token;
  balance: string; // wei/raw units
  balanceFormatted: string;
  balanceUSD: number;
  price24hChange?: number;
}

// Portfolio Types
export interface PortfolioChainBreakdown {
  chainId: number;
  chainName: string;
  totalUSD: number;
  nativeBalance: TokenBalance;
  tokens: TokenBalance[];
}

export interface Portfolio {
  walletAddress: string;
  totalUSD: number;
  chains: PortfolioChainBreakdown[];
  lastUpdated: number;
}

// Transaction Types
export enum TransactionStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
}

export interface Transaction {
  txHash: string;
  from: string;
  to: string;
  value: string;
  data?: string;
  chainId: number;
  status: TransactionStatus;
  gasPrice?: string;
  gasLimit?: string;
  nonce?: number;
  tokenAddress?: string;
  tokenSymbol?: string;
  tokenDecimals?: number;
  timestamp: number;
  blockNumber?: number;
  gasUsed?: string;
}

export interface TransactionRequest {
  from: string;
  to: string;
  value?: string;
  data?: string;
  gasLimit?: string;
  gasPrice?: string;
  maxFeePerGas?: string;
  maxPriorityFeePerGas?: string;
  nonce?: number;
  chainId: number;
}

export interface GasFeeEstimate {
  slow: {
    gasPrice: string;
    maxFeePerGas?: string;
    maxPriorityFeePerGas?: string;
    estimatedTime: number; // seconds
  };
  average: {
    gasPrice: string;
    maxFeePerGas?: string;
    maxPriorityFeePerGas?: string;
    estimatedTime: number;
  };
  fast: {
    gasPrice: string;
    maxFeePerGas?: string;
    maxPriorityFeePerGas?: string;
    estimatedTime: number;
  };
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
}

// Database Types (matches Supabase schema)
export interface DBUser {
  wallet_address: string;
  created_at: string;
}

export interface DBTransaction {
  id?: string;
  tx_hash: string;
  wallet_address: string;
  chain_id: number;
  status: TransactionStatus;
  amount: string;
  token_address?: string;
  to_address: string;
  from_address: string;
  gas_used?: string;
  gas_price?: string;
  block_number?: number;
  created_at: string;
  updated_at?: string;
}

export interface DBPortfolioSnapshot {
  id?: string;
  wallet_address: string;
  total_usd: number;
  chain_id: number;
  native_balance: string;
  token_balances: Record<string, string>; // address -> balance
  created_at: string;
}

export interface DBChain {
  id: number;
  name: string;
  symbol: string;
  rpc_url: string;
  explorer_url: string;
  icon_url?: string;
  is_testnet: boolean;
  created_at?: string;
}

// Message Passing (Extension Communication)
export enum MessageType {
  // Wallet operations
  CREATE_WALLET = 'CREATE_WALLET',
  IMPORT_WALLET = 'IMPORT_WALLET',
  UNLOCK_WALLET = 'UNLOCK_WALLET',
  LOCK_WALLET = 'LOCK_WALLET',
  GET_WALLET_STATE = 'GET_WALLET_STATE',
  ADD_ACCOUNT = 'ADD_ACCOUNT',
  SWITCH_ACCOUNT = 'SWITCH_ACCOUNT',
  
  // Network operations
  SWITCH_NETWORK = 'SWITCH_NETWORK',
  ADD_NETWORK = 'ADD_NETWORK',
  
  // Transaction operations
  SEND_TRANSACTION = 'SEND_TRANSACTION',
  SIGN_MESSAGE = 'SIGN_MESSAGE',
  ESTIMATE_GAS = 'ESTIMATE_GAS',
  
  // Portfolio operations
  GET_PORTFOLIO = 'GET_PORTFOLIO',
  GET_TOKEN_BALANCES = 'GET_TOKEN_BALANCES',
  
  // DApp communication (injected provider)
  ETH_REQUEST_ACCOUNTS = 'ETH_REQUEST_ACCOUNTS',
  ETH_SEND_TRANSACTION = 'ETH_SEND_TRANSACTION',
  ETH_SIGN_TRANSACTION = 'ETH_SIGN_TRANSACTION',
  ETH_SIGN = 'ETH_SIGN',
  ETH_SIGN_TYPED_DATA = 'ETH_SIGN_TYPED_DATA',
}

export interface ExtensionMessage<T = any> {
  type: MessageType;
  payload?: T;
  requestId?: string;
}

export interface ExtensionResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  requestId?: string;
}

// Crypto/Security Types
export interface EncryptionParams {
  password: string;
  salt?: string;
  iterations?: number;
}

export interface KeyringState {
  encryptedVaults: EncryptedWallet[];
  isUnlocked: boolean;
}

// Price Types (CoinGecko)
export interface TokenPrice {
  tokenAddress: string;
  symbol: string;
  priceUSD: number;
  priceChange24h?: number;
  lastUpdated: number;
}

export interface CoinGeckoSimplePrice {
  [key: string]: {
    usd: number;
    usd_24h_change?: number;
  };
}

// Error Types
export class RivexError extends Error {
  code: string;
  
  constructor(message: string, code: string) {
    super(message);
    this.name = 'RivexError';
    this.code = code;
  }
}

export enum ErrorCode {
  WALLET_NOT_INITIALIZED = 'WALLET_NOT_INITIALIZED',
  WALLET_LOCKED = 'WALLET_LOCKED',
  INVALID_PASSWORD = 'INVALID_PASSWORD',
  INVALID_MNEMONIC = 'INVALID_MNEMONIC',
  INVALID_PRIVATE_KEY = 'INVALID_PRIVATE_KEY',
  NETWORK_ERROR = 'NETWORK_ERROR',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  INSUFFICIENT_FUNDS = 'INSUFFICIENT_FUNDS',
  USER_REJECTED = 'USER_REJECTED',
  INVALID_ADDRESS = 'INVALID_ADDRESS',
  ENCRYPTION_ERROR = 'ENCRYPTION_ERROR',
  DECRYPTION_ERROR = 'DECRYPTION_ERROR',
}
