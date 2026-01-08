import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@rivex/ui';
import { useWalletStore } from '../../store/walletStore';

export const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { currentWallet, autoLockMinutes, setLocked } = useWalletStore();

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
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Account */}
        <Card padding="md">
          <h3 className="font-semibold text-gray-900 mb-3">Account</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Address</span>
              <button
                onClick={copyAddress}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                {currentWallet?.address.slice(0, 6)}...{currentWallet?.address.slice(-4)} 📋
              </button>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Account Name</span>
              <span className="text-sm text-gray-900">
                {currentWallet?.name || 'Account 1'}
              </span>
            </div>
          </div>
        </Card>

        {/* Security */}
        <Card padding="md">
          <h3 className="font-semibold text-gray-900 mb-3">Security</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Auto-lock</span>
              <span className="text-sm text-gray-900">{autoLockMinutes} minutes</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleLock} fullWidth>
              Lock Now
            </Button>
          </div>
        </Card>

        {/* About */}
        <Card padding="md">
          <h3 className="font-semibold text-gray-900 mb-3">About</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Version</span>
              <span className="text-sm text-gray-900">1.0.0</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">Website</span>
              <a
                href="https://rivex-wallet.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Visit →
              </a>
            </div>
          </div>
        </Card>

        {/* Danger Zone */}
        <Card padding="md" className="border-red-200">
          <h3 className="font-semibold text-red-600 mb-3">Danger Zone</h3>
          <div className="space-y-2">
            <Button variant="danger" size="sm" fullWidth>
              Export Private Key
            </Button>
            <p className="text-xs text-gray-500 text-center">
              Never share your private key with anyone!
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};
