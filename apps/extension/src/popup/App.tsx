import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useWalletStore } from '../store/walletStore';
import { Welcome } from './pages/Welcome';
import { CreateWallet } from './pages/CreateWallet';
import { ImportWallet } from './pages/ImportWallet';
import { Unlock } from './pages/Unlock';
import { Home } from './pages/Home';
import { Send } from './pages/Send';
import { Portfolio } from './pages/Portfolio';
import { Settings } from './pages/Settings';
import { Loading } from '@rivex/ui';

export const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const { isLocked, isInitialized, setLocked, setInitialized, setCurrentWallet, setWallets } =
    useWalletStore();

  useEffect(() => {
    // Get wallet state from background
    chrome.runtime.sendMessage(
      { type: 'GET_WALLET_STATE' },
      (response) => {
        if (response.success) {
          setLocked(response.data.isLocked);
          setInitialized(response.data.isInitialized);
          setCurrentWallet(response.data.currentWallet);
          setWallets(response.data.wallets);
        }
        setLoading(false);
      }
    );
  }, []);

  if (loading) {
    return (
      <div className="extension-container">
        <Loading message="Loading wallet..." />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="extension-container">
        <Routes>
          {/* Onboarding flow */}
          {!isInitialized && (
            <>
              <Route path="/" element={<Welcome />} />
              <Route path="/create" element={<CreateWallet />} />
              <Route path="/import" element={<ImportWallet />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}

          {/* Locked state */}
          {isInitialized && isLocked && (
            <>
              <Route path="/" element={<Unlock />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}

          {/* Unlocked state */}
          {isInitialized && !isLocked && (
            <>
              <Route path="/" element={<Home />} />
              <Route path="/send" element={<Send />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </>
          )}
        </Routes>
      </div>
    </BrowserRouter>
  );
};
