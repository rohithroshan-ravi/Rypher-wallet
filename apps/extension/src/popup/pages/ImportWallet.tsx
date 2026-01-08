import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '@rivex/ui';
import { useWalletStore } from '../../store/walletStore';

export const ImportWallet: React.FC = () => {
  const navigate = useNavigate();
  const { setInitialized, setLocked } = useWalletStore();

  const [importType, setImportType] = useState<'mnemonic' | 'privateKey'>('mnemonic');
  const [mnemonic, setMnemonic] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImport = async () => {
    setError('');

    // Validate
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const value = importType === 'mnemonic' ? mnemonic.trim() : privateKey.trim();
    if (!value) {
      setError(`Please enter your ${importType === 'mnemonic' ? 'seed phrase' : 'private key'}`);
      return;
    }

    setLoading(true);

    try {
      const response = await new Promise<any>((resolve) => {
        chrome.runtime.sendMessage(
          {
            type: 'IMPORT_WALLET',
            payload: {
              type: importType,
              value,
              password,
            },
          },
          resolve
        );
      });

      if (response.success) {
        setInitialized(true);
        setLocked(false);
        navigate('/', { replace: true });
      } else {
        setError(response.error || 'Failed to import wallet');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to import wallet');
    } finally {
      setLoading(false);
    }
  };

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
        <h2 className="text-2xl font-bold mb-2">Import Wallet</h2>
        <p className="text-gray-600 mb-6">Restore your wallet using your seed phrase or private key</p>

        <div className="flex gap-2 mb-6">
          <Button
            variant={importType === 'mnemonic' ? 'primary' : 'outline'}
            onClick={() => setImportType('mnemonic')}
            fullWidth
          >
            Seed Phrase
          </Button>
          <Button
            variant={importType === 'privateKey' ? 'primary' : 'outline'}
            onClick={() => setImportType('privateKey')}
            fullWidth
          >
            Private Key
          </Button>
        </div>

        <div className="space-y-4">
          {importType === 'mnemonic' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seed Phrase (12 words)
              </label>
              <textarea
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={4}
                placeholder="Enter your 12-word seed phrase separated by spaces"
                value={mnemonic}
                onChange={(e) => setMnemonic(e.target.value)}
              />
            </div>
          ) : (
            <Input
              type="password"
              label="Private Key"
              placeholder="0x..."
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              fullWidth
            />
          )}

          <Input
            type="password"
            label="New Password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            helperText="This will be used to unlock your wallet"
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
            onClick={handleImport}
            loading={loading}
          >
            Import Wallet
          </Button>
        </div>
      </Card>
    </div>
  );
};
