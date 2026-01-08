import { ethers } from 'ethers';
import type {
  Portfolio,
  PortfolioChainBreakdown,
  TokenBalance,
  Token,
} from '@rivex/types';
import { getNativeBalance, getTokenBalance, getTokenMetadata, CHAINS } from '@rivex/chain';
import { getNativeTokenPrice, getTokenPrice } from './prices';

/**
 * Portfolio calculation logic
 * Fetches balances, prices, and calculates total portfolio value
 */

/**
 * Get native token balance with price
 */
export const getNativeTokenBalance = async (
  walletAddress: string,
  chainId: number
): Promise<TokenBalance> => {
  const chain = CHAINS[chainId];
  if (!chain) {
    throw new Error(`Unsupported chain: ${chainId}`);
  }

  try {
    // Fetch balance
    const balanceWei = await getNativeBalance(walletAddress, chainId);
    const balanceFormatted = ethers.formatEther(balanceWei);

    // Fetch price
    const priceData = await getNativeTokenPrice(chain.symbol);

    const nativeToken: Token = {
      address: '0x0',
      symbol: chain.symbol,
      name: chain.name,
      decimals: 18,
      chainId,
    };

    return {
      token: nativeToken,
      balance: balanceWei.toString(),
      balanceFormatted,
      balanceUSD: priceData ? parseFloat(balanceFormatted) * priceData.priceUSD : 0,
      price24hChange: priceData?.priceChange24h,
    };
  } catch (error) {
    console.error(`Error fetching native balance for chain ${chainId}:`, error);
    
    // Return zero balance on error
    const nativeToken: Token = {
      address: '0x0',
      symbol: chain.symbol,
      name: chain.name,
      decimals: 18,
      chainId,
    };

    return {
      token: nativeToken,
      balance: '0',
      balanceFormatted: '0.0',
      balanceUSD: 0,
    };
  }
};

/**
 * Get ERC20 token balance with price
 */
export const getERC20TokenBalance = async (
  tokenAddress: string,
  walletAddress: string,
  chainId: number
): Promise<TokenBalance | null> => {
  try {
    // Fetch token metadata
    const metadata = await getTokenMetadata(tokenAddress, chainId);

    // Fetch balance
    const balanceRaw = await getTokenBalance(tokenAddress, walletAddress, chainId);
    const balanceFormatted = ethers.formatUnits(balanceRaw, metadata.decimals);

    // Skip if balance is zero
    if (balanceRaw === 0n) {
      return null;
    }

    // Fetch price
    const priceData = await getTokenPrice(tokenAddress, chainId);

    const token: Token = {
      address: tokenAddress,
      symbol: metadata.symbol,
      name: metadata.name,
      decimals: metadata.decimals,
      chainId,
    };

    return {
      token,
      balance: balanceRaw.toString(),
      balanceFormatted,
      balanceUSD: priceData ? parseFloat(balanceFormatted) * priceData.priceUSD : 0,
      price24hChange: priceData?.priceChange24h,
    };
  } catch (error) {
    console.error(`Error fetching token balance for ${tokenAddress}:`, error);
    return null;
  }
};

/**
 * Get portfolio for a single chain
 */
export const getChainPortfolio = async (
  walletAddress: string,
  chainId: number,
  tokenAddresses: string[] = []
): Promise<PortfolioChainBreakdown> => {
  const chain = CHAINS[chainId];
  if (!chain) {
    throw new Error(`Unsupported chain: ${chainId}`);
  }

  // Fetch native balance
  const nativeBalance = await getNativeTokenBalance(walletAddress, chainId);

  // Fetch ERC20 token balances
  const tokenBalances: TokenBalance[] = [];
  for (const tokenAddress of tokenAddresses) {
    const tokenBalance = await getERC20TokenBalance(tokenAddress, walletAddress, chainId);
    if (tokenBalance) {
      tokenBalances.push(tokenBalance);
    }
  }

  // Calculate total USD value
  const totalUSD =
    nativeBalance.balanceUSD + tokenBalances.reduce((sum, tb) => sum + tb.balanceUSD, 0);

  return {
    chainId,
    chainName: chain.name,
    totalUSD,
    nativeBalance,
    tokens: tokenBalances,
  };
};

/**
 * Get complete portfolio across all chains
 */
export const getCompletePortfolio = async (
  walletAddress: string,
  chainIds: number[] = [1, 137, 56, 42161, 10, 43114],
  tokensByChain: Map<number, string[]> = new Map()
): Promise<Portfolio> => {
  const chainBreakdowns: PortfolioChainBreakdown[] = [];

  // Fetch portfolio for each chain in parallel
  const promises = chainIds.map((chainId) => {
    const tokenAddresses = tokensByChain.get(chainId) || [];
    return getChainPortfolio(walletAddress, chainId, tokenAddresses);
  });

  const results = await Promise.allSettled(promises);

  for (const result of results) {
    if (result.status === 'fulfilled') {
      chainBreakdowns.push(result.value);
    } else {
      console.error('Error fetching chain portfolio:', result.reason);
    }
  }

  // Calculate total portfolio value
  const totalUSD = chainBreakdowns.reduce((sum, chain) => sum + chain.totalUSD, 0);

  return {
    walletAddress,
    totalUSD,
    chains: chainBreakdowns,
    lastUpdated: Date.now(),
  };
};

/**
 * Format USD value for display
 */
export const formatUSD = (value: number): string => {
  if (value === 0) return '$0.00';
  if (value < 0.01) return '<$0.01';
  if (value < 1) return `$${value.toFixed(4)}`;
  if (value < 1000) return `$${value.toFixed(2)}`;
  if (value < 1000000) return `$${(value / 1000).toFixed(2)}K`;
  return `$${(value / 1000000).toFixed(2)}M`;
};

/**
 * Format token balance for display
 */
export const formatTokenBalance = (balance: string, decimals: number, maxDecimals: number = 6): string => {
  const formatted = ethers.formatUnits(balance, decimals);
  const number = parseFloat(formatted);
  
  if (number === 0) return '0';
  if (number < 0.000001) return '<0.000001';
  
  // Limit decimal places
  const parts = formatted.split('.');
  if (parts.length === 2 && parts[1].length > maxDecimals) {
    return `${parts[0]}.${parts[1].slice(0, maxDecimals)}`;
  }
  
  return formatted;
};

/**
 * Format percentage change
 */
export const formatPercentChange = (change: number | undefined): string => {
  if (change === undefined) return 'N/A';
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}%`;
};
