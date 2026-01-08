import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Badge, EmptyState, Loading } from '@rivex/ui';
import { useWalletStore } from '../../store/walletStore';
import { usePortfolioStore } from '../../store/portfolioStore';
import { getCompletePortfolio, formatUSD, formatTokenBalance, formatPercentChange } from '@rivex/portfolio';

export const Portfolio: React.FC = () => {
  const navigate = useNavigate();
  const { currentWallet } = useWalletStore();
  const { portfolio, loading, setPortfolio, setLoading, setError } = usePortfolioStore();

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="text-gray-600 hover:text-gray-900"
        >
          ←
        </button>
        <h1 className="text-xl font-bold text-gray-900">Portfolio</h1>
      </div>

      <div className="p-4">
        {loading ? (
          <Loading message="Loading portfolio..." />
        ) : !portfolio ? (
          <EmptyState
            icon={<span className="text-6xl">📊</span>}
            title="Failed to load portfolio"
            description="Please try again"
            action={{
              label: 'Retry',
              onClick: loadPortfolio,
            }}
          />
        ) : portfolio.totalUSD === 0 ? (
          <EmptyState
            icon={<span className="text-6xl">💰</span>}
            title="No assets yet"
            description="Your portfolio is empty. Start by receiving some tokens!"
          />
        ) : (
          <>
            {/* Total Value */}
            <Card padding="lg" className="mb-4 text-center">
              <p className="text-sm text-gray-600 mb-1">Total Portfolio Value</p>
              <h2 className="text-4xl font-bold text-gray-900">
                {formatUSD(portfolio.totalUSD)}
              </h2>
              <p className="text-xs text-gray-500 mt-2">
                Last updated: {new Date(portfolio.lastUpdated).toLocaleTimeString()}
              </p>
            </Card>

            {/* Chain Breakdown */}
            <div className="space-y-4">
              {portfolio.chains
                .filter((chain) => chain.totalUSD > 0 || chain.nativeBalance.balanceFormatted !== '0.0')
                .map((chain) => (
                  <Card key={chain.chainId} padding="md">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-gray-900">{chain.chainName}</h3>
                      <span className="font-medium text-gray-900">
                        {formatUSD(chain.totalUSD)}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {/* Native Token */}
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <span className="text-sm">⚡</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {chain.nativeBalance.token.symbol}
                            </p>
                            {chain.nativeBalance.price24hChange !== undefined && (
                              <Badge
                                variant={
                                  chain.nativeBalance.price24hChange >= 0 ? 'success' : 'error'
                                }
                                size="sm"
                              >
                                {formatPercentChange(chain.nativeBalance.price24hChange)}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            {formatTokenBalance(
                              chain.nativeBalance.balance,
                              chain.nativeBalance.token.decimals
                            )}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatUSD(chain.nativeBalance.balanceUSD)}
                          </p>
                        </div>
                      </div>

                      {/* ERC20 Tokens */}
                      {chain.tokens.map((tokenBalance) => (
                        <div
                          key={tokenBalance.token.address}
                          className="flex items-center justify-between p-2 bg-gray-50 rounded"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-secondary-100 rounded-full flex items-center justify-center">
                              <span className="text-sm">🪙</span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {tokenBalance.token.symbol}
                              </p>
                              {tokenBalance.price24hChange !== undefined && (
                                <Badge
                                  variant={tokenBalance.price24hChange >= 0 ? 'success' : 'error'}
                                  size="sm"
                                >
                                  {formatPercentChange(tokenBalance.price24hChange)}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-gray-900">
                              {formatTokenBalance(
                                tokenBalance.balance,
                                tokenBalance.token.decimals
                              )}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatUSD(tokenBalance.balanceUSD)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
