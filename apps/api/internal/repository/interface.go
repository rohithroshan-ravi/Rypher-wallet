package repository

import (
	"context"

	"github.com/rivex-wallet/api/internal/models"
)

// Repository defines all database operations
// This interface makes it easy to swap implementations between Supabase and MongoDB
type Repository interface {
	// User operations
	CreateUser(ctx context.Context, walletAddress string) error
	GetUser(ctx context.Context, walletAddress string) (map[string]interface{}, error)

	// Transaction operations
	CreateTransaction(ctx context.Context, tx *models.Transaction) error
	GetTransaction(ctx context.Context, txHash string) (*models.Transaction, error)
	GetTransactionsByWallet(ctx context.Context, walletAddress string) ([]models.Transaction, error)
	UpdateTransaction(ctx context.Context, tx *models.Transaction) error

	// Portfolio operations
	CreatePortfolioSnapshot(ctx context.Context, snapshot *models.PortfolioSnapshot) error
	GetLatestPortfolioSnapshot(ctx context.Context, walletAddress string, chainID int) (*models.PortfolioSnapshot, error)
	GetPortfolioSnapshotsByWallet(ctx context.Context, walletAddress string) ([]models.PortfolioSnapshot, error)

	// Chain operations
	CreateChain(ctx context.Context, chainID int, name, symbol, rpcURL, explorerURL string, iconURL *string, isTestnet bool) error
	GetChain(ctx context.Context, chainID int) (map[string]interface{}, error)
	GetAllChains(ctx context.Context) ([]map[string]interface{}, error)

	// Connection management
	Close(ctx context.Context) error
}
