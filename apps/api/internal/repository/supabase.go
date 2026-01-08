package repository

import (
	"github.com/rivex-wallet/api/internal/config"
)

type SupabaseRepository struct {
	config *config.Config
}

func NewSupabaseRepository(cfg *config.Config) *SupabaseRepository {
	return &SupabaseRepository{config: cfg}
}

// TODO: Implement Supabase client initialization and methods
