import { create } from 'zustand';
import type { NetworkState, Chain } from '@rivex/types';
import { CHAINS, DEFAULT_CHAIN_ID } from '@rivex/chain';

interface NetworkStore extends NetworkState {
  switchChain: (chainId: number) => void;
  addChain: (chain: Chain) => void;
}

export const useNetworkStore = create<NetworkStore>((set) => ({
  currentChainId: DEFAULT_CHAIN_ID,
  chains: Object.values(CHAINS),

  switchChain: (chainId) => set({ currentChainId: chainId }),
  addChain: (chain) => set((state) => ({ chains: [...state.chains, chain] })),
}));
