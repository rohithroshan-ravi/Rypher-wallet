import { ethers } from 'ethers';
import { Wallet, EncryptedWallet, ErrorCode, RivexError } from '@rivex/types';
import { encrypt, decrypt } from './encryption';

/**
 * Keyring manages wallet creation, import, and storage
 * All private keys are encrypted before storage
 * 
 * SECURITY:
 * - Private keys NEVER stored in plain text
 * - Encryption happens client-side only
 * - Mnemonic derivation follows BIP-39/BIP-44 standards
 */

const DERIVATION_PATH_PREFIX = "m/44'/60'/0'/0/"; // Ethereum BIP-44 path

/**
 * Generate a new wallet with mnemonic
 */
export const createWallet = (
  accountIndex: number = 0
): {
  mnemonic: string;
  wallet: Wallet;
  privateKey: string;
} => {
  try {
    // Generate mnemonic (12 words by default)
    const mnemonicObj = ethers.Wallet.createRandom().mnemonic;
    if (!mnemonicObj) {
      throw new Error('Failed to generate mnemonic');
    }

    const mnemonic = mnemonicObj.phrase;

    // Derive wallet from mnemonic
    const path = `${DERIVATION_PATH_PREFIX}${accountIndex}`;
    const hdNode = ethers.HDNodeWallet.fromPhrase(mnemonic, undefined, path);

    return {
      mnemonic,
      wallet: {
        address: hdNode.address,
        publicKey: hdNode.publicKey,
        index: accountIndex,
      },
      privateKey: hdNode.privateKey,
    };
  } catch (error) {
    console.error('Error creating wallet:', error);
    throw new RivexError('Failed to create wallet', ErrorCode.ENCRYPTION_ERROR);
  }
};

/**
 * Import wallet from mnemonic phrase
 */
export const importFromMnemonic = (
  mnemonic: string,
  accountIndex: number = 0
): {
  wallet: Wallet;
  privateKey: string;
} => {
  try {
    // Validate and normalize mnemonic
    const normalizedMnemonic = mnemonic.trim().toLowerCase();
    
    // Verify mnemonic is valid
    if (!ethers.Mnemonic.isValidMnemonic(normalizedMnemonic)) {
      throw new RivexError('Invalid mnemonic phrase', ErrorCode.INVALID_MNEMONIC);
    }

    // Derive wallet
    const path = `${DERIVATION_PATH_PREFIX}${accountIndex}`;
    const hdNode = ethers.HDNodeWallet.fromPhrase(normalizedMnemonic, undefined, path);

    return {
      wallet: {
        address: hdNode.address,
        publicKey: hdNode.publicKey,
        index: accountIndex,
      },
      privateKey: hdNode.privateKey,
    };
  } catch (error) {
    if (error instanceof RivexError) throw error;
    console.error('Error importing from mnemonic:', error);
    throw new RivexError('Failed to import wallet from mnemonic', ErrorCode.INVALID_MNEMONIC);
  }
};

/**
 * Import wallet from private key
 */
export const importFromPrivateKey = (
  privateKey: string
): {
  wallet: Wallet;
  privateKey: string;
} => {
  try {
    // Validate and normalize private key
    let normalizedKey = privateKey.trim();
    if (!normalizedKey.startsWith('0x')) {
      normalizedKey = '0x' + normalizedKey;
    }

    // Create wallet from private key
    const ethersWallet = new ethers.Wallet(normalizedKey);
    
    // Get public key using signing key
    const signingKey = new ethers.SigningKey(normalizedKey);
    const publicKey = signingKey.publicKey;

    return {
      wallet: {
        address: ethersWallet.address,
        publicKey,
        index: 0, // Imported keys don't have derivation index
      },
      privateKey: ethersWallet.privateKey,
    };
  } catch (error) {
    console.error('Error importing from private key:', error);
    throw new RivexError('Invalid private key', ErrorCode.INVALID_PRIVATE_KEY);
  }
};

/**
 * Derive additional account from mnemonic
 */
export const deriveAccount = (
  mnemonic: string,
  accountIndex: number
): {
  wallet: Wallet;
  privateKey: string;
} => {
  return importFromMnemonic(mnemonic, accountIndex);
};

/**
 * Encrypt and store wallet
 */
export const encryptWallet = async (
  privateKey: string,
  address: string,
  password: string,
  index: number = 0,
  name?: string
): Promise<EncryptedWallet> => {
  try {
    const { encrypted, iv, salt } = await encrypt(privateKey, { password });

    return {
      address,
      encryptedPrivateKey: encrypted,
      iv,
      salt,
      index,
      name,
    };
  } catch (error) {
    console.error('Error encrypting wallet:', error);
    throw new RivexError('Failed to encrypt wallet', ErrorCode.ENCRYPTION_ERROR);
  }
};

/**
 * Decrypt wallet to get private key
 */
export const decryptWallet = async (
  encryptedWallet: EncryptedWallet,
  password: string
): Promise<string> => {
  try {
    const privateKey = await decrypt(
      encryptedWallet.encryptedPrivateKey,
      encryptedWallet.iv,
      encryptedWallet.salt,
      password
    );

    // Verify decrypted private key matches address
    const wallet = new ethers.Wallet(privateKey);
    if (wallet.address.toLowerCase() !== encryptedWallet.address.toLowerCase()) {
      throw new Error('Decrypted private key does not match wallet address');
    }

    return privateKey;
  } catch (error) {
    if (error instanceof RivexError) throw error;
    console.error('Error decrypting wallet:', error);
    throw new RivexError('Failed to decrypt wallet', ErrorCode.DECRYPTION_ERROR);
  }
};

/**
 * Sign transaction with private key
 */
export const signTransaction = async (
  transaction: ethers.TransactionRequest,
  privateKey: string
): Promise<string> => {
  try {
    const wallet = new ethers.Wallet(privateKey);
    const signedTx = await wallet.signTransaction(transaction);
    return signedTx;
  } catch (error) {
    console.error('Error signing transaction:', error);
    throw new RivexError('Failed to sign transaction', ErrorCode.TRANSACTION_FAILED);
  }
};

/**
 * Sign message with private key
 */
export const signMessage = async (message: string, privateKey: string): Promise<string> => {
  try {
    const wallet = new ethers.Wallet(privateKey);
    const signature = await wallet.signMessage(message);
    return signature;
  } catch (error) {
    console.error('Error signing message:', error);
    throw error;
  }
};

/**
 * Sign typed data (EIP-712)
 */
export const signTypedData = async (
  domain: ethers.TypedDataDomain,
  types: Record<string, ethers.TypedDataField[]>,
  value: Record<string, any>,
  privateKey: string
): Promise<string> => {
  try {
    const wallet = new ethers.Wallet(privateKey);
    const signature = await wallet.signTypedData(domain, types, value);
    return signature;
  } catch (error) {
    console.error('Error signing typed data:', error);
    throw error;
  }
};

/**
 * Validate Ethereum address
 */
export const isValidAddress = (address: string): boolean => {
  return ethers.isAddress(address);
};

/**
 * Format address to checksum format
 */
export const toChecksumAddress = (address: string): string => {
  return ethers.getAddress(address);
};
