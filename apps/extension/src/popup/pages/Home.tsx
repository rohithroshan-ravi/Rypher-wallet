import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Loading, Badge } from '@rivex/ui';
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
    <div className="min-h-screen bg-slate-950 flex flex-col pb-24">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="relative">
            <button
              onClick={() => setShowNetworkMenu(!showNetworkMenu)}
              className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium text-white"
            >
              <span className="text-green-400">●</span>
              {currentChain?.name || 'Unknown'}
              <span>▼</span>
            </button>

            {showNetworkMenu && (
              <div className="absolute top-full mt-2 left-0 bg-slate-800 rounded-lg shadow-lg py-2 z-10 min-w-[180px] border border-slate-700">
                {chains.filter(c => !c.isTestnet).map((chain) => (
                  <button
                    key={chain.id}
                    onClick={() => {
                      switchChain(chain.id);
                      setShowNetworkMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left hover:bg-slate-700 flex items-center justify-between text-sm text-white"
                  >
                    <span>{chain.name}</span>
                    {chain.id === currentChainId && (
                      <span className="text-green-400">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => navigate('/settings')}
            className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-white"
          >
            ⚙️
          </button>
        </div>

        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full mx-auto mb-3 flex items-center justify-center">
            <span className="text-2xl">👛</span>
          </div>
          <button
            onClick={copyAddress}
            className="text-slate-300 hover:text-white text-xs flex items-center gap-2 mx-auto transition-colors"
          >
            {currentWallet && formatAddress(currentWallet.address)}
            <span>📋</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-4">
        {/* Balance Card */}
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 mb-4 text-center p-6">
          {loading ? (
            <Loading message="Loading portfolio..." />
          ) : portfolio ? (
            <>
              <p className="text-slate-400 text-sm mb-2">Total Balance</p>
              <h2 className="wallet-balance mb-1">
                {formatUSD(portfolio.totalUSD)}
              </h2>
              <p className="text-sm text-green-400 mb-4">✓ Synced 30 seconds ago</p>
              <button
                onClick={() => navigate('/portfolio')}
                className="text-xs text-green-400 hover:text-green-300 transition-colors"
              >
                View Detailed Portfolio →
              </button>
            </>
          ) : (
            <div>
              <p className="text-slate-300 mb-3">Failed to load portfolio</p>
              <Button size="sm" onClick={loadPortfolio} className="w-full">
                Retry
              </Button>
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <button
            onClick={() => navigate('/send')}
            className="wallet-card p-4 text-center hover:bg-slate-800 transition-colors"
          >
            <div className="text-2xl mb-2">↓</div>
            <p className="text-xs text-white">Receive</p>
          </button>
          <button
            onClick={() => navigate('/send')}
            className="wallet-card p-4 text-center hover:bg-slate-800 transition-colors"
          >
            <div className="text-2xl mb-2">↑</div>
            <p className="text-xs text-white">Send</p>
          </button>
          <button
            onClick={() => navigate('/portfolio')}
            className="wallet-card p-4 text-center hover:bg-slate-800 transition-colors"
          >
            <div className="text-2xl mb-2">⎘</div>
            <p className="text-xs text-white">Swap</p>
          </button>
        </div>

        {/* Crypto Assets */}
        {portfolio && portfolio.chains.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white">Crypto actives</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">24</span>
                <button className="p-1 bg-slate-800 rounded hover:bg-slate-700 transition-colors">
                  🔄
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {portfolio.chains
                .filter((c) => c.totalUSD > 0)
                .sort((a, b) => b.totalUSD - a.totalUSD)
                .slice(0, 4)
                .map((chain) => (
                  <Card
                    key={chain.chainId}
                    className="p-3 flex items-center justify-between hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-sm">
                        {chain.chainName.slice(0, 1)}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium text-white">{chain.chainName}</p>
                        <p className="text-xs text-slate-500">2.05.21 ↗ +3.21%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-white">
                        {formatUSD(chain.totalUSD)}
                      </p>
                      <Badge variant="success" className="text-xs px-2 py-0.5">
                        +2.1%
                      </Badge>
                    </div>
                  </Card>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 w-[375px] bg-slate-900 border-t border-slate-800 flex justify-around items-center py-3">
        <button
          className="tab-bar-item active text-green-500"
          onClick={() => navigate('/')}
        >
          🏠
        </button>
        <button
          className="tab-bar-item text-slate-400 hover:text-white"
          onClick={() => navigate('/portfolio')}
        >
          📊
        </button>
        <button
          className="tab-bar-item text-slate-400 hover:text-white"
          onClick={() => navigate('/send')}
        >
          ✈️
        </button>
        <button
          className="tab-bar-item text-slate-400 hover:text-white"
          onClick={handleLock}
        >
          🔒
        </button>
      </div>
    </div>
  );
};
