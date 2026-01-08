import { ethers } from 'ethers';
import { CHAINS } from './chains';
import type { GasFeeEstimate } from '@rivex/types';

/**
 * RPC helper functions
 * Backend should implement rate limiting and caching
 */

// Cache providers to avoid creating multiple instances
const providerCache = new Map<number, ethers.JsonRpcProvider>();

export const getProvider = (chainId: number): ethers.JsonRpcProvider => {
  const cached = providerCache.get(chainId);
  if (cached) return cached;

  const chain = CHAINS[chainId];
  if (!chain) {
    throw new Error(`Unsupported chain ID: ${chainId}`);
  }

  const provider = new ethers.JsonRpcProvider(chain.rpcUrl, {
    chainId: chain.id,
    name: chain.name,
  });

  providerCache.set(chainId, provider);
  return provider;
};

export const clearProviderCache = (): void => {
  providerCache.clear();
};

/**
 * Get native token balance for an address
 */
export const getNativeBalance = async (
  address: string,
  chainId: number
): Promise<bigint> => {
  try {
    const provider = getProvider(chainId);
    const balance = await provider.getBalance(address);
    return balance;
  } catch (error) {
    console.error(`Error fetching native balance for ${address} on chain ${chainId}:`, error);
    throw error;
  }
};

/**
 * Get ERC20 token balance
 */
export const getTokenBalance = async (
  tokenAddress: string,
  walletAddress: string,
  chainId: number
): Promise<bigint> => {
  try {
    const provider = getProvider(chainId);
    const abi = ['function balanceOf(address) view returns (uint256)'];
    const contract = new ethers.Contract(tokenAddress, abi, provider);
    const balance = await contract.balanceOf(walletAddress);
    return balance;
  } catch (error) {
    console.error(
      `Error fetching token balance for ${tokenAddress} on chain ${chainId}:`,
      error
    );
    throw error;
  }
};

/**
 * Get token metadata (name, symbol, decimals)
 */
export const getTokenMetadata = async (
  tokenAddress: string,
  chainId: number
): Promise<{ name: string; symbol: string; decimals: number }> => {
  try {
    const provider = getProvider(chainId);
    const abi = [
      'function name() view returns (string)',
      'function symbol() view returns (string)',
      'function decimals() view returns (uint8)',
    ];
    const contract = new ethers.Contract(tokenAddress, abi, provider);

    const [name, symbol, decimals] = await Promise.all([
      contract.name(),
      contract.symbol(),
      contract.decimals(),
    ]);

    return { name, symbol, decimals: Number(decimals) };
  } catch (error) {
    console.error(`Error fetching token metadata for ${tokenAddress}:`, error);
    throw error;
  }
};

/**
 * Estimate gas for a transaction
 */
export const estimateGas = async (
  transaction: ethers.TransactionRequest,
  chainId: number
): Promise<bigint> => {
  try {
    const provider = getProvider(chainId);
    const gasLimit = await provider.estimateGas(transaction);
    return gasLimit;
  } catch (error) {
    console.error('Error estimating gas:', error);
    throw error;
  }
};

/**
 * Get gas fee estimates (slow, average, fast)
 */
export const getGasFeeEstimates = async (chainId: number): Promise<GasFeeEstimate> => {
  try {
    const provider = getProvider(chainId);
    const feeData = await provider.getFeeData();

    // Check if EIP-1559 is supported
    if (feeData.maxFeePerGas && feeData.maxPriorityFeePerGas) {
      const baseFee = feeData.maxFeePerGas - feeData.maxPriorityFeePerGas;
      const priorityFee = feeData.maxPriorityFeePerGas;

      return {
        slow: {
          gasPrice: (baseFee + priorityFee / 2n).toString(),
          maxFeePerGas: (baseFee + priorityFee / 2n).toString(),
          maxPriorityFeePerGas: (priorityFee / 2n).toString(),
          estimatedTime: 60, // ~1 minute
        },
        average: {
          gasPrice: (baseFee + priorityFee).toString(),
          maxFeePerGas: (baseFee + priorityFee).toString(),
          maxPriorityFeePerGas: priorityFee.toString(),
          estimatedTime: 30, // ~30 seconds
        },
        fast: {
          gasPrice: (baseFee + priorityFee * 2n).toString(),
          maxFeePerGas: (baseFee + priorityFee * 2n).toString(),
          maxPriorityFeePerGas: (priorityFee * 2n).toString(),
          estimatedTime: 15, // ~15 seconds
        },
      };
    }

    // Legacy gas pricing
    const gasPrice = feeData.gasPrice || 0n;
    return {
      slow: {
        gasPrice: ((gasPrice * 90n) / 100n).toString(),
        estimatedTime: 60,
      },
      average: {
        gasPrice: gasPrice.toString(),
        estimatedTime: 30,
      },
      fast: {
        gasPrice: ((gasPrice * 120n) / 100n).toString(),
        estimatedTime: 15,
      },
    };
  } catch (error) {
    console.error('Error fetching gas fee estimates:', error);
    throw error;
  }
};

/**
 * Get transaction receipt
 */
export const getTransactionReceipt = async (
  txHash: string,
  chainId: number
): Promise<ethers.TransactionReceipt | null> => {
  try {
    const provider = getProvider(chainId);
    const receipt = await provider.getTransactionReceipt(txHash);
    return receipt;
  } catch (error) {
    console.error(`Error fetching transaction receipt for ${txHash}:`, error);
    throw error;
  }
};

/**
 * Get current block number
 */
export const getBlockNumber = async (chainId: number): Promise<number> => {
  try {
    const provider = getProvider(chainId);
    const blockNumber = await provider.getBlockNumber();
    return blockNumber;
  } catch (error) {
    console.error('Error fetching block number:', error);
    throw error;
  }
};

/**
 * Send raw transaction
 */
export const sendRawTransaction = async (
  signedTx: string,
  chainId: number
): Promise<string> => {
  try {
    const provider = getProvider(chainId);
    const tx = await provider.broadcastTransaction(signedTx);
    return tx.hash;
  } catch (error) {
    console.error('Error sending transaction:', error);
    throw error;
  }
};

/**
 * Wait for transaction confirmation
 */
export const waitForTransaction = async (
  txHash: string,
  chainId: number,
  confirmations: number = 1
): Promise<ethers.TransactionReceipt | null> => {
  try {
    const provider = getProvider(chainId);
    const receipt = await provider.waitForTransaction(txHash, confirmations);
    return receipt;
  } catch (error) {
    console.error(`Error waiting for transaction ${txHash}:`, error);
    throw error;
  }
};

/**
 * Get transaction count (nonce)
 */
export const getTransactionCount = async (
  address: string,
  chainId: number
): Promise<number> => {
  try {
    const provider = getProvider(chainId);
    const nonce = await provider.getTransactionCount(address, 'pending');
    return nonce;
  } catch (error) {
    console.error(`Error fetching transaction count for ${address}:`, error);
    throw error;
  }
};
