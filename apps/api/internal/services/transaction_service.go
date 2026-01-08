package services

import (
	"github.com/rivex-wallet/api/internal/config"
	"github.com/rivex-wallet/api/internal/models"
	"github.com/rivex-wallet/api/internal/repository"
)

type TransactionService struct {
	repo   *repository.SupabaseRepository
	config *config.Config
}

func NewTransactionService(repo *repository.SupabaseRepository, cfg *config.Config) *TransactionService {
	return &TransactionService{
		repo:   repo,
		config: cfg,
	}
}

func (s *TransactionService) CreateTransaction(tx *models.Transaction) (*models.Transaction, error) {
	// TODO: Implement Supabase insert
	// For now, return mock response
	return tx, nil
}

func (s *TransactionService) GetTransactionsByAddress(address string) ([]*models.Transaction, error) {
	// TODO: Implement Supabase query
	return []*models.Transaction{}, nil
}

func (s *TransactionService) GetTransaction(address, txHash string) (*models.Transaction, error) {
	// TODO: Implement Supabase query
	return nil, nil
}

func (s *TransactionService) UpdateTransactionStatus(txHash, status string, blockNumber *int, gasUsed *string) (*models.Transaction, error) {
	// TODO: Implement Supabase update
	return nil, nil
}
