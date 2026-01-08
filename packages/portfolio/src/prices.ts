import type { TokenPrice, CoinGeckoSimplePrice } from '@rivex/types';

/**
 * CoinGecko API integration (Free tier)
 * Rate limits: 10-50 calls/minute
 * Backend should cache prices with short TTL (5-10 minutes)
 */

const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';

// Map chain IDs to CoinGecko platform IDs
const CHAIN_TO_PLATFORM: Record<number, string> = {
  1: 'ethereum',
  137: 'polygon-pos',
  56: 'binance-smart-chain',
  42161: 'arbitrum-one',
  10: 'optimistic-ethereum',
  43114: 'avalanche',
};

// Map native token symbols to CoinGecko IDs
const NATIVE_TOKEN_IDS: Record<string, string> = {
  ETH: 'ethereum',
  MATIC: 'matic-network',
  BNB: 'binancecoin',
  AVAX: 'avalanche-2',
};

/**
 * Get native token price by symbol
 */
export const getNativeTokenPrice = async (symbol: string): Promise<TokenPrice | null> => {
  try {
    const coinId = NATIVE_TOKEN_IDS[symbol.toUpperCase()];
    if (!coinId) {
      console.warn(`No CoinGecko ID found for symbol: ${symbol}`);
      return null;
    }

    const response = await fetch(
      `${COINGECKO_API_BASE}/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`);
    }

    const data: CoinGeckoSimplePrice = await response.json();

    if (!data[coinId]) {
      return null;
    }

    return {
      tokenAddress: '0x0', // Native token
      symbol: symbol.toUpperCase(),
      priceUSD: data[coinId].usd,
      priceChange24h: data[coinId].usd_24h_change,
      lastUpdated: Date.now(),
    };
  } catch (error) {
    console.error(`Error fetching price for ${symbol}:`, error);
    return null;
  }
};

/**
 * Get ERC20 token price by contract address
 */
export const getTokenPrice = async (
  tokenAddress: string,
  chainId: number
): Promise<TokenPrice | null> => {
  try {
    const platform = CHAIN_TO_PLATFORM[chainId];
    if (!platform) {
      console.warn(`Unsupported chain for price lookup: ${chainId}`);
      return null;
    }

    const response = await fetch(
      `${COINGECKO_API_BASE}/simple/token_price/${platform}?contract_addresses=${tokenAddress}&vs_currencies=usd&include_24hr_change=true`
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`);
    }

    const data: Record<string, { usd: number; usd_24h_change?: number }> = await response.json();

    const addressLower = tokenAddress.toLowerCase();
    if (!data[addressLower]) {
      return null;
    }

    return {
      tokenAddress,
      symbol: '', // Symbol should be fetched separately
      priceUSD: data[addressLower].usd,
      priceChange24h: data[addressLower].usd_24h_change,
      lastUpdated: Date.now(),
    };
  } catch (error) {
    console.error(`Error fetching price for token ${tokenAddress}:`, error);
    return null;
  }
};

/**
 * Get multiple token prices in one call (more efficient)
 */
export const getMultipleTokenPrices = async (
  tokenAddresses: string[],
  chainId: number
): Promise<Map<string, TokenPrice>> => {
  const prices = new Map<string, TokenPrice>();

  try {
    const platform = CHAIN_TO_PLATFORM[chainId];
    if (!platform) {
      console.warn(`Unsupported chain for price lookup: ${chainId}`);
      return prices;
    }

    // CoinGecko allows up to 100 addresses per request
    const chunks = chunkArray(tokenAddresses, 100);

    for (const chunk of chunks) {
      const addresses = chunk.join(',');
      const response = await fetch(
        `${COINGECKO_API_BASE}/simple/token_price/${platform}?contract_addresses=${addresses}&vs_currencies=usd&include_24hr_change=true`
      );

      if (!response.ok) {
        console.error(`CoinGecko API error: ${response.statusText}`);
        continue;
      }

      const data: Record<string, { usd: number; usd_24h_change?: number }> = await response.json();

      for (const [address, priceData] of Object.entries(data)) {
        prices.set(address, {
          tokenAddress: address,
          symbol: '',
          priceUSD: priceData.usd,
          priceChange24h: priceData.usd_24h_change,
          lastUpdated: Date.now(),
        });
      }
    }
  } catch (error) {
    console.error('Error fetching multiple token prices:', error);
  }

  return prices;
};

/**
 * Search for token by symbol or name
 */
export const searchToken = async (query: string): Promise<any[]> => {
  try {
    const response = await fetch(`${COINGECKO_API_BASE}/search?query=${encodeURIComponent(query)}`);

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.coins || [];
  } catch (error) {
    console.error('Error searching tokens:', error);
    return [];
  }
};

// Helper function to chunk array
const chunkArray = <T>(array: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
};
