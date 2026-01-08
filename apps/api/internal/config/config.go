package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port                string
	Environment         string
	SupabaseURL         string
	SupabaseKey         string
	SupabaseServiceKey  string
	RPCRateLimit        int
	RPCCacheTTLSeconds  int
	CoinGeckoAPIKey     string
}

func New() *Config {
	rateLimit, _ := strconv.Atoi(getEnv("RPC_RATE_LIMIT", "100"))
	cacheTTL, _ := strconv.Atoi(getEnv("RPC_CACHE_TTL_SECONDS", "300"))

	return &Config{
		Port:                getEnv("PORT", "8080"),
		Environment:         getEnv("ENV", "development"),
		SupabaseURL:         getEnv("SUPABASE_URL", ""),
		SupabaseKey:         getEnv("SUPABASE_KEY", ""),
		SupabaseServiceKey:  getEnv("SUPABASE_SERVICE_KEY", ""),
		RPCRateLimit:        rateLimit,
		RPCCacheTTLSeconds:  cacheTTL,
		CoinGeckoAPIKey:     getEnv("COINGECKO_API_KEY", ""),
	}
}

func getEnv(key, defaultValue string) string {
	value := os.Getenv(key)
	if value == "" {
		return defaultValue
	}
	return value
}
