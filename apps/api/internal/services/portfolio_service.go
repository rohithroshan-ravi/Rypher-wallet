package services

import (
	"github.com/rivex-wallet/api/internal/config"
	"github.com/rivex-wallet/api/internal/repository"
)

type PortfolioService struct {
	repo   *repository.MongoDBRepository
	config *config.Config
}

func NewPortfolioService(repo *repository.MongoDBRepository, cfg *config.Config) *PortfolioService {
	return &PortfolioService{
		repo:   repo,
		config: cfg,
	}
}
