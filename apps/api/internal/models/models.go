package models

import "time"

// Transaction represents a blockchain transaction
type Transaction struct {
	ID           string    `json:"id"`
	TxHash       string    `json:"tx_hash"`
	WalletAddress string   `json:"wallet_address"`
	ChainID      int       `json:"chain_id"`
	Status       string    `json:"status"`
	Amount       string    `json:"amount"`
	TokenAddress *string   `json:"token_address,omitempty"`
	ToAddress    string    `json:"to_address"`
	FromAddress  string    `json:"from_address"`
	GasUsed      *string   `json:"gas_used,omitempty"`
	GasPrice     *string   `json:"gas_price,omitempty"`
	BlockNumber  *int      `json:"block_number,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// PortfolioSnapshot represents a portfolio snapshot
type PortfolioSnapshot struct {
	ID            string                 `json:"id"`
	WalletAddress string                 `json:"wallet_address"`
	TotalUSD      float64                `json:"total_usd"`
	ChainID       int                    `json:"chain_id"`
	NativeBalance string                 `json:"native_balance"`
	TokenBalances map[string]string      `json:"token_balances"`
	CreatedAt     time.Time              `json:"created_at"`
}

// TokenPrice represents token price data
type TokenPrice struct {
	TokenAddress  string    `json:"token_address"`
	Symbol        string    `json:"symbol"`
	PriceUSD      float64   `json:"price_usd"`
	PriceChange24h *float64 `json:"price_change_24h,omitempty"`
	LastUpdated   time.Time `json:"last_updated"`
}

// APIResponse is a standard API response wrapper
type APIResponse struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
	Message string      `json:"message,omitempty"`
}
