import { create } from 'zustand';
import type { Portfolio } from '@rivex/types';

interface PortfolioStore {
  portfolio: Portfolio | null;
  loading: boolean;
  error: string | null;
  setPortfolio: (portfolio: Portfolio | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const usePortfolioStore = create<PortfolioStore>((set) => ({
  portfolio: null,
  loading: false,
  error: null,

  setPortfolio: (portfolio) => set({ portfolio, error: null }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error, loading: false }),
}));
