import React, { useState } from 'react';
import { Button, Input, Card } from '@rivex/ui';
import { useWalletStore } from '../../store/walletStore';

export const Unlock: React.FC = () => {
  const { setLocked, setCurrentWallet } = useWalletStore();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await new Promise<any>((resolve) => {
        chrome.runtime.sendMessage(
          {
            type: 'UNLOCK_WALLET',
            payload: { password },
          },
          resolve
        );
      });

      if (response.success) {
        setCurrentWallet(response.data.wallet);
        setLocked(false);
      } else {
        setError(response.error || 'Incorrect password');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to unlock wallet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-secondary-500 p-6 flex flex-col items-center justify-center">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-white rounded-full mx-auto mb-4 flex items-center justify-center">
          <span className="text-4xl">🔒</span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Welcome Back</h1>
        <p className="text-white/90">Enter your password to unlock Rivex</p>
      </div>

      <Card className="w-full max-w-md" padding="lg">
        <form onSubmit={handleUnlock} className="space-y-4">
          <Input
            type="password"
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={error}
            autoFocus
            fullWidth
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
          >
            Unlock
          </Button>
        </form>
      </Card>
    </div>
  );
};
