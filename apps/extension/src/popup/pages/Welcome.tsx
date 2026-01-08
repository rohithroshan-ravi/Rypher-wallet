import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@rivex/ui';

export const Welcome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-secondary-500 p-6 flex flex-col items-center justify-center">
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-white rounded-full mx-auto mb-4 flex items-center justify-center">
          <span className="text-4xl">🔐</span>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Welcome to Rivex</h1>
        <p className="text-white/90">Your secure Web3 wallet with built-in portfolio tracker</p>
      </div>

      <Card className="w-full max-w-md" padding="lg">
        <div className="space-y-4">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => navigate('/create')}
          >
            Create New Wallet
          </Button>

          <Button
            variant="outline"
            size="lg"
            fullWidth
            onClick={() => navigate('/import')}
          >
            Import Existing Wallet
          </Button>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-gray-700">
            <strong>New to Web3?</strong> Create a new wallet to get started. We'll generate a
            secure seed phrase for you.
          </p>
        </div>
      </Card>

      <div className="mt-8 text-center text-white/80 text-sm">
        <p>Production-grade security • Built-in portfolio tracking</p>
      </div>
    </div>
  );
};
