import type { RivexProvider } from './provider';

declare global {
  interface Window {
    ethereum?: RivexProvider;
  }
}

export {};
