package main

import (
	"context"
	"log"
	"os"

	"github.com/joho/godotenv"
	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"
	"github.com/rivex-wallet/api/internal/config"
	"github.com/rivex-wallet/api/internal/handlers"
	"github.com/rivex-wallet/api/internal/repository"
	"github.com/rivex-wallet/api/internal/services"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using system environment variables")
	}

	// Initialize config
	cfg := config.New()

	// Initialize MongoDB repository
	repo, err := repository.NewMongoDBRepository(cfg)
	if err != nil {
		log.Fatalf("Failed to initialize MongoDB repository: %v", err)
	}
	defer repo.Close(context.Background())

	// Initialize Echo
	e := echo.New()
	e.HidePort = true
	e.HideBanner = true

	// Middleware
	e.Use(middleware.Logger())
	e.Use(middleware.Recover())
	e.Use(middleware.CORSWithConfig(middleware.CORSConfig{
		AllowOrigins: []string{
			"http://localhost:3000",
			"http://localhost:5173",
			"chrome-extension://*",
		},
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Content-Type", "Authorization"},
	}))

	// Rate limiting
	e.Use(middleware.RateLimiter(middleware.NewRateLimiterMemoryStore(100)))

	// Initialize services
	txService := services.NewTransactionService(repo, cfg)
	portfolioService := services.NewPortfolioService(repo, cfg)
	priceService := services.NewPriceService(cfg)

	// Initialize handlers
	healthHandler := handlers.NewHealthHandler()
	txHandler := handlers.NewTransactionHandler(txService)
	portfolioHandler := handlers.NewPortfolioHandler(portfolioService)
	priceHandler := handlers.NewPriceHandler(priceService)

	// Routes
	api := e.Group("/api/v1")

	// Health check
	api.GET("/health", healthHandler.Health)

	// Transactions
	api.POST("/transactions", txHandler.CreateTransaction)
	api.GET("/transactions/:address", txHandler.GetTransactions)
	api.GET("/transactions/:address/:txHash", txHandler.GetTransaction)
	api.PUT("/transactions/:txHash/status", txHandler.UpdateTransactionStatus)

	// Portfolio
	api.GET("/portfolio/:address", portfolioHandler.GetPortfolio)
	api.POST("/portfolio/snapshot", portfolioHandler.CreateSnapshot)

	// Prices
	api.GET("/prices/native/:symbol", priceHandler.GetNativeTokenPrice)
	api.GET("/prices/token/:chainId/:address", priceHandler.GetTokenPrice)
	api.POST("/prices/tokens", priceHandler.GetMultipleTokenPrices)

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Starting Rypher Wallet API server on port %s", port)
	log.Printf("Connected to MongoDB: %s", cfg.MongoDBName)
	if err := e.Start(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
