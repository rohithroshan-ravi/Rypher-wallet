import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '@rivex/ui';
import { useWalletStore } from '../../store/walletStore';
import { useNetworkStore } from '../../store/networkStore';
import { isValidAddress } from '@rivex/crypto';

export const Send: React.FC = () => {
  const navigate = useNavigate();
  const { currentWallet } = useWalletStore();
  const { currentChainId, chains } = useNetworkStore();

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const currentChain = chains.find((c) => c.id === currentChainId);

  const handleSend = async () => {
    setError('');

    // Validation
    if (!recipient) {
      setError('Please enter recipient address');
      return;
    }

    if (!isValidAddress(recipient)) {
      setError('Invalid recipient address');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);

    try {
      // TODO: Implement transaction sending
      // 1. Get gas estimates
      // 2. Show confirmation popup
      // 3. Sign transaction
      // 4. Broadcast transaction
      // 5. Track status

      setError('Transaction sending not yet fully implemented');
    } catch (err: any) {
      setError(err.message || 'Failed to send transaction');
    } finally {
      setLoading(false);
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
        <h1 className="text-xl font-bold text-gray-900">Send</h1>
      </div>

      <div className="p-4">
        <Card padding="lg">
          <div className="space-y-4">
            {/* Network Info */}
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-700">
                <strong>Network:</strong> {currentChain?.name}
              </p>
              <p className="text-sm text-gray-700">
                <strong>From:</strong> {currentWallet?.address.slice(0, 10)}...
                {currentWallet?.address.slice(-8)}
              </p>
            </div>

            {/* Recipient */}
            <Input
              label="Recipient Address"
              placeholder="0x..."
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              fullWidth
            />

            {/* Amount */}
            <Input
              label={`Amount (${currentChain?.symbol || 'ETH'})`}
              type="number"
              step="0.000001"
              placeholder="0.0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              fullWidth
            />

            {/* Gas Fee Estimate */}
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700 mb-2">
                <strong>Estimated Gas Fee:</strong>
              </p>
              <p className="text-sm text-gray-600">Calculating...</p>
              <p className="text-xs text-gray-500 mt-1">
                Gas fee estimation coming soon
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => navigate('/')}
                fullWidth
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleSend}
                loading={loading}
                fullWidth
              >
                Continue
              </Button>
            </div>
          </div>
        </Card>

        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            ⚠️ Always double-check the recipient address before sending. Transactions cannot be
            reversed!
          </p>
        </div>
      </div>
    </div>
  );
};
