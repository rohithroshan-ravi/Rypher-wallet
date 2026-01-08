import { create } from 'zustand';
import type { WalletState, Wallet } from '@rivex/types';

interface WalletStore extends WalletState {
  setLocked: (locked: boolean) => void;
  setInitialized: (initialized: boolean) => void;
  setCurrentWallet: (wallet: Wallet | null) => void;
  setWallets: (wallets: Wallet[]) => void;
  addWallet: (wallet: Wallet) => void;
  updateActivity: () => void;
  setAutoLockMinutes: (minutes: number) => void;
}

export const useWalletStore = create<WalletStore>((set) => ({
  isLocked: true,
  isInitialized: false,
  currentWallet: null,
  wallets: [] as Wallet[],
  autoLockMinutes: 15,
  lastActivityTimestamp: Date.now(),

  setLocked: (locked: boolean) => set({ isLocked: locked }),
  setInitialized: (initialized: boolean) => set({ isInitialized: initialized }),
  setCurrentWallet: (wallet: Wallet | null) => set({ currentWallet: wallet }),
  setWallets: (wallets: Wallet[]) => set({ wallets }),
  addWallet: (wallet: Wallet) => set((state: WalletStore) => ({ wallets: [...state.wallets, wallet] })),
  updateActivity: () => set({ lastActivityTimestamp: Date.now() }),
  setAutoLockMinutes: (minutes: number) => set({ autoLockMinutes: minutes }),
}));
