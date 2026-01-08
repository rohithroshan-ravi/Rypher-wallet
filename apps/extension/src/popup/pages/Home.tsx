import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Loading } from '@rivex/ui';
import { useWalletStore } from '../../store/walletStore';
import { useNetworkStore } from '../../store/networkStore';
import { usePortfolioStore } from '../../store/portfolioStore';
import { getCompletePortfolio, formatUSD } from '@rivex/portfolio';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { currentWallet, setLocked } = useWalletStore();
  const { currentChainId, chains, switchChain } = useNetworkStore();
  const { portfolio, loading, setPortfolio, setLoading, setError } = usePortfolioStore();

  const [showNetworkMenu, setShowNetworkMenu] = useState(false);

  const currentChain = chains.find((c) => c.id === currentChainId);

  useEffect(() => {
    if (currentWallet) {
      loadPortfolio();
    }
  }, [currentWallet]);

  const loadPortfolio = async () => {
    if (!currentWallet) return;

    setLoading(true);
    try {
      const portfolioData = await getCompletePortfolio(currentWallet.address);
      setPortfolio(portfolioData);
    } catch (error: any) {
      setError(error.message || 'Failed to load portfolio');
    }
  };

  const handleLock = () => {
    chrome.runtime.sendMessage({ type: 'LOCK_WALLET' });
    setLocked(true);
  };

  const copyAddress = () => {
    if (currentWallet) {
      navigator.clipboard.writeText(currentWallet.address);
      // TODO: Show toast notification
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="relative">
            <button
              onClick={() => setShowNetworkMenu(!showNetworkMenu)}
              className="flex items-center gap-2 px-3 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
            >
              <span className="text-white text-sm font-medium">
                {currentChain?.name || 'Unknown'}
              </span>
              <span className="text-white text-xs">▼</span>
            </button>

            {showNetworkMenu && (
              <div className="absolute top-full mt-2 left-0 bg-white rounded-lg shadow-lg py-2 z-10 min-w-[200px]">
                {chains.filter(c => !c.isTestnet).map((chain) => (
                  <button
                    key={chain.id}
                    onClick={() => {
                      switchChain(chain.id);
                      setShowNetworkMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center justify-between"
                  >
                    <span className="text-sm">{chain.name}</span>
                    {chain.id === currentChainId && (
                      <span className="text-primary-600">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => navigate('/settings')}
            className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
          >
            <span className="text-white">⚙️</span>
          </button>
        </div>

        <div className="text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full mx-auto mb-3 flex items-center justify-center">
            <span className="text-2xl">👛</span>
          </div>
          <button
            onClick={copyAddress}
            className="text-white/90 hover:text-white text-sm flex items-center gap-2 mx-auto"
          >
            {currentWallet && formatAddress(currentWallet.address)}
            <span className="text-xs">📋</span>
          </button>
        </div>
      </div>

      {/* Balance */}
      <div className="p-6">
        <Card padding="lg" className="text-center mb-4">
          {loading ? (
            <Loading message="Loading portfolio..." />
          ) : portfolio ? (
            <>
              <p className="text-sm text-gray-600 mb-1">Total Balance</p>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                {formatUSD(portfolio.totalUSD)}
              </h2>
              <button
                onClick={() => navigate('/portfolio')}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                View Detailed Portfolio →
              </button>
            </>
          ) : (
            <div>
              <p className="text-gray-600">Failed to load portfolio</p>
              <Button size="sm" onClick={loadPortfolio} className="mt-2">
                Retry
              </Button>
            </div>
          )}
        </Card>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Button variant="primary" onClick={() => navigate('/send')} fullWidth>
            Send
          </Button>
          <Button variant="outline" onClick={copyAddress} fullWidth>
            Receive
          </Button>
        </div>

        {/* Quick Stats */}
        {portfolio && portfolio.chains.length > 0 && (
          <Card padding="md">
            <h3 className="font-semibold text-gray-900 mb-3">Assets by Chain</h3>
            <div className="space-y-2">
              {portfolio.chains
                .filter((c) => c.totalUSD > 0)
                .sort((a, b) => b.totalUSD - a.totalUSD)
                .slice(0, 3)
                .map((chain) => (
                  <div key={chain.chainId} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{chain.chainName}</span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatUSD(chain.totalUSD)}
                    </span>
                  </div>
                ))}
            </div>
          </Card>
        )}
      </div>

      {/* Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <Button variant="ghost" size="sm" onClick={handleLock} fullWidth>
          🔒 Lock Wallet
        </Button>
      </div>
    </div>
  );
};
