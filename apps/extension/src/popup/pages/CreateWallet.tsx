import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '@rivex/ui';
import { useWalletStore } from '../../store/walletStore';

export const CreateWallet: React.FC = () => {
  const navigate = useNavigate();
  const { setInitialized, setLocked } = useWalletStore();

  const [step, setStep] = useState<'password' | 'mnemonic' | 'confirm'>('password');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [mnemonicConfirmed, setMnemonicConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateWallet = async () => {
    setError('');

    // Validate password
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await new Promise<any>((resolve) => {
        chrome.runtime.sendMessage(
          {
            type: 'CREATE_WALLET',
            payload: { password },
          },
          resolve
        );
      });

      if (response.success) {
        setMnemonic(response.data.mnemonic);
        setStep('mnemonic');
      } else {
        setError(response.error || 'Failed to create wallet');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create wallet');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = () => {
    setInitialized(true);
    setLocked(false);
    navigate('/', { replace: true });
  };

  if (step === 'password') {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="mb-6">
          <button
            onClick={() => navigate('/')}
            className="text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            ← Back
          </button>
        </div>

        <Card padding="lg">
          <h2 className="text-2xl font-bold mb-2">Create Password</h2>
          <p className="text-gray-600 mb-6">
            This password will be used to unlock your wallet locally. Never share it with anyone.
          </p>

          <div className="space-y-4">
            <Input
              type="password"
              label="Password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
            />

            <Input
              type="password"
              label="Confirm Password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              fullWidth
            />

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleCreateWallet}
              loading={loading}
            >
              Create Wallet
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (step === 'mnemonic') {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <Card padding="lg">
          <h2 className="text-2xl font-bold mb-2">Backup Seed Phrase</h2>
          <p className="text-gray-600 mb-4">
            Write down these 12 words in order and keep them safe. You'll need them to recover your
            wallet.
          </p>

          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
            <p className="text-sm text-yellow-800">
              ⚠️ <strong>Never share your seed phrase!</strong> Anyone with these words can access
              your funds.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-6">
            {mnemonic.split(' ').map((word, index) => (
              <div
                key={index}
                className="p-3 bg-white border border-gray-200 rounded-lg text-center"
              >
                <span className="text-xs text-gray-500 block">{index + 1}</span>
                <span className="font-mono font-medium">{word}</span>
              </div>
            ))}
          </div>

          <div className="mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={mnemonicConfirmed}
                onChange={(e) => setMnemonicConfirmed(e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm text-gray-700">
                I have written down my seed phrase
              </span>
            </label>
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleComplete}
            disabled={!mnemonicConfirmed}
          >
            Continue
          </Button>
        </Card>
      </div>
    );
  }

  return null;
};
