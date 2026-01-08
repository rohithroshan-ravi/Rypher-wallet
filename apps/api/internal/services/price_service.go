package services

import (
	"github.com/rivex-wallet/api/internal/config"
)

type PriceService struct {
	config *config.Config
}

func NewPriceService(cfg *config.Config) *PriceService {
	return &PriceService{config: cfg}
}
