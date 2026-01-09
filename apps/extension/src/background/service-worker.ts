/**
 * Background Service Worker (Manifest V3)
 * 
 * Responsibilities:
 * - Manage encrypted storage
 * - Handle message passing between popup and content scripts
 * - Auto-lock timer
 * - Transaction signing
 * - State persistence
 * 
 * SECURITY: Private keys stay encrypted in storage, only decrypted in memory when needed
 */

import type {
  ExtensionMessage,
  ExtensionResponse,
  EncryptedWallet,
  Wallet,
} from '@rivex/types';
import {
  createWallet,
  importFromMnemonic,
  importFromPrivateKey,
  encryptWallet,
  decryptWallet,
  signTransaction,
  signMessage,
} from '@rivex/crypto';


// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id) {
    await chrome.sidePanel.open({ tabId: tab.id });
  }
});

// In-memory state (cleared on lock)
interface BackgroundState {
  isUnlocked: boolean;
  currentPassword: string | null;
  encryptedWallets: EncryptedWallet[];
  currentWalletIndex: number;
  autoLockMinutes: number;
  lastActivityTimestamp: number;
}

let state: BackgroundState = {
  isUnlocked: false,
  currentPassword: null,
  encryptedWallets: [],
  currentWalletIndex: 0,
  autoLockMinutes: 15,
  lastActivityTimestamp: Date.now(),
};

// Initialize from storage
const initializeState = async () => {
  const stored = await chrome.storage.local.get([
    'encryptedWallets',
    'currentWalletIndex',
    'autoLockMinutes',
  ]);

  state.encryptedWallets = stored.encryptedWallets || [];
  state.currentWalletIndex = stored.currentWalletIndex || 0;
  state.autoLockMinutes = stored.autoLockMinutes || 15;
};

initializeState();

// Auto-lock alarm
chrome.alarms.create('autoLock', { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'autoLock' && state.isUnlocked) {
    const now = Date.now();
    const elapsed = (now - state.lastActivityTimestamp) / 1000 / 60; // minutes

    if (elapsed >= state.autoLockMinutes) {
      lockWallet();
      console.log('Wallet auto-locked due to inactivity');
    }
  }
});

// Message handler
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    handleMessage(message)
      .then((response) => sendResponse(response))
      .catch((error) => {
        sendResponse({
          success: false,
          error: error.message || 'Unknown error',
          requestId: message.requestId,
        });
      });

    return true; // Keep channel open for async response
  }
);

const handleMessage = async (
  message: ExtensionMessage
): Promise<ExtensionResponse> => {
  const { type, payload, requestId } = message;

  // Update activity timestamp for non-query operations
  state.lastActivityTimestamp = Date.now();

  try {
    switch (type) {
      case 'CREATE_WALLET':
        return await handleCreateWallet(payload);

      case 'IMPORT_WALLET':
        return await handleImportWallet(payload);

      case 'UNLOCK_WALLET':
        return await handleUnlockWallet(payload);

      case 'LOCK_WALLET':
        return handleLockWallet();

      case 'GET_WALLET_STATE':
        return handleGetWalletState();

      case 'ADD_ACCOUNT':
        return await handleAddAccount();

      case 'SWITCH_ACCOUNT':
        return await handleSwitchAccount(payload);

      case 'SEND_TRANSACTION':
        return await handleSendTransaction(payload);

      case 'SIGN_MESSAGE':
        return await handleSignMessage(payload);

      case 'ETH_REQUEST_ACCOUNTS':
        return await handleEthRequestAccounts();

      case 'ETH_SEND_TRANSACTION':
        return await handleEthSendTransaction(payload);

      default:
        return {
          success: false,
          error: `Unknown message type: ${type}`,
          requestId,
        };
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Unknown error',
      requestId,
    };
  }
};

// Handler implementations
const handleCreateWallet = async (payload: { password: string }): Promise<ExtensionResponse> => {
  const { password } = payload;

  // Create new wallet
  const { mnemonic, wallet, privateKey } = createWallet(0);

  // Encrypt and store
  const encrypted = await encryptWallet(privateKey, wallet.address, password, 0, 'Account 1');

  state.encryptedWallets = [encrypted];
  state.currentWalletIndex = 0;
  state.currentPassword = password;
  state.isUnlocked = true;

  // Save to storage
  await chrome.storage.local.set({
    encryptedWallets: state.encryptedWallets,
    currentWalletIndex: state.currentWalletIndex,
  });

  return {
    success: true,
    data: {
      mnemonic, // Return once for user to backup
      wallet,
    },
  };
};

const handleImportWallet = async (payload: {
  type: 'mnemonic' | 'privateKey';
  value: string;
  password: string;
}): Promise<ExtensionResponse> => {
  const { type, value, password } = payload;

  let wallet: Wallet;
  let privateKey: string;

  if (type === 'mnemonic') {
    const result = importFromMnemonic(value, 0);
    wallet = result.wallet;
    privateKey = result.privateKey;
  } else {
    const result = importFromPrivateKey(value);
    wallet = result.wallet;
    privateKey = result.privateKey;
  }

  // Encrypt and store
  const encrypted = await encryptWallet(privateKey, wallet.address, password, 0, 'Account 1');

  state.encryptedWallets = [encrypted];
  state.currentWalletIndex = 0;
  state.currentPassword = password;
  state.isUnlocked = true;

  await chrome.storage.local.set({
    encryptedWallets: state.encryptedWallets,
    currentWalletIndex: state.currentWalletIndex,
  });

  return {
    success: true,
    data: { wallet },
  };
};

const handleUnlockWallet = async (payload: { password: string }): Promise<ExtensionResponse> => {
  const { password } = payload;

  if (state.encryptedWallets.length === 0) {
    return {
      success: false,
      error: 'No wallet found',
    };
  }

  try {
    // Try to decrypt current wallet to verify password
    const currentEncrypted = state.encryptedWallets[state.currentWalletIndex];
    await decryptWallet(currentEncrypted, password);

    state.currentPassword = password;
    state.isUnlocked = true;
    state.lastActivityTimestamp = Date.now();

    return {
      success: true,
      data: {
        wallet: {
          address: currentEncrypted.address,
          index: currentEncrypted.index,
          name: currentEncrypted.name,
        },
      },
    };
  } catch (error: any) {
    return {
      success: false,
      error: 'Incorrect password',
    };
  }
};

const handleLockWallet = (): ExtensionResponse => {
  lockWallet();
  return { success: true };
};

const lockWallet = () => {
  state.isUnlocked = false;
  state.currentPassword = null;
  // Keep encrypted wallets in memory for faster unlock
};

const handleGetWalletState = (): ExtensionResponse => {
  const isInitialized = state.encryptedWallets.length > 0;
  let currentWallet = null;

  if (isInitialized && state.isUnlocked) {
    const encrypted = state.encryptedWallets[state.currentWalletIndex];
    currentWallet = {
      address: encrypted.address,
      index: encrypted.index,
      name: encrypted.name,
    };
  }

  return {
    success: true,
    data: {
      isLocked: !state.isUnlocked,
      isInitialized,
      currentWallet,
      wallets: state.encryptedWallets.map((w) => ({
        address: w.address,
        index: w.index,
        name: w.name,
      })),
    },
  };
};

const handleAddAccount = async (): Promise<ExtensionResponse> => {
  if (!state.isUnlocked || !state.currentPassword) {
    return { success: false, error: 'Wallet is locked' };
  }

  // TODO: Implement account derivation from mnemonic
  // For now, only support single account
  return {
    success: false,
    error: 'Multiple accounts not yet implemented',
  };
};

const handleSwitchAccount = async (payload: { index: number }): Promise<ExtensionResponse> => {
  if (!state.isUnlocked) {
    return { success: false, error: 'Wallet is locked' };
  }

  const { index } = payload;

  if (index < 0 || index >= state.encryptedWallets.length) {
    return { success: false, error: 'Invalid account index' };
  }

  state.currentWalletIndex = index;
  await chrome.storage.local.set({ currentWalletIndex: index });

  return { success: true };
};

const handleSendTransaction = async (payload: any): Promise<ExtensionResponse> => {
  if (!state.isUnlocked || !state.currentPassword) {
    return { success: false, error: 'Wallet is locked' };
  }

  const currentEncrypted = state.encryptedWallets[state.currentWalletIndex];
  const privateKey = await decryptWallet(currentEncrypted, state.currentPassword);

  const signedTx = await signTransaction(payload.transaction, privateKey);

  return {
    success: true,
    data: { signedTx },
  };
};

const handleSignMessage = async (payload: { message: string }): Promise<ExtensionResponse> => {
  if (!state.isUnlocked || !state.currentPassword) {
    return { success: false, error: 'Wallet is locked' };
  }

  const currentEncrypted = state.encryptedWallets[state.currentWalletIndex];
  const privateKey = await decryptWallet(currentEncrypted, state.currentPassword);

  const signature = await signMessage(payload.message, privateKey);

  return {
    success: true,
    data: { signature },
  };
};

// DApp communication handlers
const handleEthRequestAccounts = async (): Promise<ExtensionResponse> => {
  if (!state.isUnlocked) {
    return { success: false, error: 'Wallet is locked' };
  }

  const currentEncrypted = state.encryptedWallets[state.currentWalletIndex];

  return {
    success: true,
    data: [currentEncrypted.address],
  };
};

const handleEthSendTransaction = async (payload: any): Promise<ExtensionResponse> => {
  // TODO: Show approval popup for DApp transactions
  return handleSendTransaction(payload);
};

export {};
