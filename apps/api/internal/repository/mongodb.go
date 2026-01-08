package repository

import (
	"context"
	"errors"
	"time"

	"github.com/rivex-wallet/api/internal/config"
	"github.com/rivex-wallet/api/internal/models"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type MongoDBRepository struct {
	client *mongo.Client
	db     *mongo.Database
}

// NewMongoDBRepository creates a new MongoDB repository
func NewMongoDBRepository(cfg *config.Config) (*MongoDBRepository, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	client, err := mongo.Connect(ctx, options.Client().ApplyURI(cfg.MongoDBURI))
	if err != nil {
		return nil, err
	}

	// Verify connection
	err = client.Ping(ctx, nil)
	if err != nil {
		return nil, err
	}

	db := client.Database(cfg.MongoDBName)

	repo := &MongoDBRepository{
		client: client,
		db:     db,
	}

	// Initialize collections and indexes
	if err := repo.ensureIndexes(); err != nil {
		return nil, err
	}

	return repo, nil
}

// ensureIndexes creates all necessary indexes for collections
func (r *MongoDBRepository) ensureIndexes() error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Users collection indexes
	usersIndexModel := mongo.IndexModel{
		Keys: bson.D{
			{Key: "wallet_address", Value: 1},
		},
	}
	_, err := r.db.Collection("users").Indexes().CreateOne(ctx, usersIndexModel)
	if err != nil {
		return err
	}

	// Transactions collection indexes
	txIndexModels := []mongo.IndexModel{
		{
			Keys: bson.D{
				{Key: "wallet_address", Value: 1},
			},
		},
		{
			Keys: bson.D{
				{Key: "tx_hash", Value: 1},
			},
			Options: options.Index().SetUnique(true),
		},
		{
			Keys: bson.D{
				{Key: "chain_id", Value: 1},
			},
		},
		{
			Keys: bson.D{
				{Key: "created_at", Value: -1},
			},
		},
	}
	_, err = r.db.Collection("transactions").Indexes().CreateMany(ctx, txIndexModels)
	if err != nil {
		return err
	}

	// Portfolio snapshots collection indexes
	portfolioIndexModels := []mongo.IndexModel{
		{
			Keys: bson.D{
				{Key: "wallet_address", Value: 1},
			},
		},
		{
			Keys: bson.D{
				{Key: "chain_id", Value: 1},
			},
		},
		{
			Keys: bson.D{
				{Key: "created_at", Value: -1},
			},
		},
	}
	_, err = r.db.Collection("portfolio_snapshots").Indexes().CreateMany(ctx, portfolioIndexModels)
	if err != nil {
		return err
	}

	// Chains collection index
	chainsIndexModel := mongo.IndexModel{
		Keys: bson.D{
			{Key: "id", Value: 1},
		},
		Options: options.Index().SetUnique(true),
	}
	_, err = r.db.Collection("chains").Indexes().CreateOne(ctx, chainsIndexModel)
	if err != nil {
		return err
	}

	return nil
}

// User operations

// CreateUser creates a new user
func (r *MongoDBRepository) CreateUser(ctx context.Context, walletAddress string) error {
	user := bson.M{
		"wallet_address": walletAddress,
		"created_at":     time.Now(),
	}

	_, err := r.db.Collection("users").InsertOne(ctx, user)
	return err
}

// GetUser retrieves a user by wallet address
func (r *MongoDBRepository) GetUser(ctx context.Context, walletAddress string) (map[string]interface{}, error) {
	var user map[string]interface{}
	err := r.db.Collection("users").FindOne(ctx, bson.M{"wallet_address": walletAddress}).Decode(&user)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}
	return user, nil
}

// Transaction operations

// CreateTransaction creates a new transaction
func (r *MongoDBRepository) CreateTransaction(ctx context.Context, tx *models.Transaction) error {
	txDoc := bson.M{
		"tx_hash":        tx.TxHash,
		"wallet_address": tx.WalletAddress,
		"chain_id":       tx.ChainID,
		"status":         tx.Status,
		"amount":         tx.Amount,
		"token_address":  tx.TokenAddress,
		"to_address":     tx.ToAddress,
		"from_address":   tx.FromAddress,
		"gas_used":       tx.GasUsed,
		"gas_price":      tx.GasPrice,
		"block_number":   tx.BlockNumber,
		"created_at":     time.Now(),
		"updated_at":     time.Now(),
	}

	result, err := r.db.Collection("transactions").InsertOne(ctx, txDoc)
	if err != nil {
		return err
	}

	tx.ID = result.InsertedID.(primitive.ObjectID).Hex()
	return nil
}

// GetTransaction retrieves a transaction by tx_hash
func (r *MongoDBRepository) GetTransaction(ctx context.Context, txHash string) (*models.Transaction, error) {
	var result map[string]interface{}
	err := r.db.Collection("transactions").FindOne(ctx, bson.M{"tx_hash": txHash}).Decode(&result)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}

	return mongoDocToTransaction(result), nil
}

// GetTransactionsByWallet retrieves all transactions for a wallet
func (r *MongoDBRepository) GetTransactionsByWallet(ctx context.Context, walletAddress string) ([]models.Transaction, error) {
	cursor, err := r.db.Collection("transactions").Find(ctx, bson.M{"wallet_address": walletAddress})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var transactions []models.Transaction
	if err := cursor.All(ctx, &transactions); err != nil {
		return nil, err
	}

	return transactions, nil
}

// UpdateTransaction updates a transaction
func (r *MongoDBRepository) UpdateTransaction(ctx context.Context, tx *models.Transaction) error {
	update := bson.M{
		"$set": bson.M{
			"status":       tx.Status,
			"gas_used":     tx.GasUsed,
			"gas_price":    tx.GasPrice,
			"block_number": tx.BlockNumber,
			"updated_at":   time.Now(),
		},
	}

	result, err := r.db.Collection("transactions").UpdateOne(ctx, bson.M{"tx_hash": tx.TxHash}, update)
	if err != nil {
		return err
	}

	if result.MatchedCount == 0 {
		return errors.New("transaction not found")
	}

	return nil
}

// Portfolio operations

// CreatePortfolioSnapshot creates a new portfolio snapshot
func (r *MongoDBRepository) CreatePortfolioSnapshot(ctx context.Context, snapshot *models.PortfolioSnapshot) error {
	snapshotDoc := bson.M{
		"wallet_address": snapshot.WalletAddress,
		"total_usd":      snapshot.TotalUSD,
		"chain_id":       snapshot.ChainID,
		"native_balance": snapshot.NativeBalance,
		"token_balances": snapshot.TokenBalances,
		"created_at":     time.Now(),
	}

	result, err := r.db.Collection("portfolio_snapshots").InsertOne(ctx, snapshotDoc)
	if err != nil {
		return err
	}

	snapshot.ID = result.InsertedID.(primitive.ObjectID).Hex()
	return nil
}

// GetLatestPortfolioSnapshot retrieves the latest portfolio snapshot for a wallet and chain
func (r *MongoDBRepository) GetLatestPortfolioSnapshot(ctx context.Context, walletAddress string, chainID int) (*models.PortfolioSnapshot, error) {
	opts := options.FindOne().SetSort(bson.M{"created_at": -1})
	var result map[string]interface{}
	err := r.db.Collection("portfolio_snapshots").FindOne(ctx, bson.M{
		"wallet_address": walletAddress,
		"chain_id":       chainID,
	}, opts).Decode(&result)

	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}

	return mongoDocToPortfolioSnapshot(result), nil
}

// GetPortfolioSnapshotsByWallet retrieves all portfolio snapshots for a wallet
func (r *MongoDBRepository) GetPortfolioSnapshotsByWallet(ctx context.Context, walletAddress string) ([]models.PortfolioSnapshot, error) {
	opts := options.Find().SetSort(bson.M{"created_at": -1})
	cursor, err := r.db.Collection("portfolio_snapshots").Find(ctx, bson.M{"wallet_address": walletAddress}, opts)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var snapshots []models.PortfolioSnapshot
	if err := cursor.All(ctx, &snapshots); err != nil {
		return nil, err
	}

	return snapshots, nil
}

// Chain operations

// CreateChain creates a new chain reference
func (r *MongoDBRepository) CreateChain(ctx context.Context, chainID int, name, symbol, rpcURL, explorerURL string, iconURL *string, isTestnet bool) error {
	chainDoc := bson.M{
		"id":           chainID,
		"name":         name,
		"symbol":       symbol,
		"rpc_url":      rpcURL,
		"explorer_url": explorerURL,
		"icon_url":     iconURL,
		"is_testnet":   isTestnet,
		"created_at":   time.Now(),
	}

	_, err := r.db.Collection("chains").InsertOne(ctx, chainDoc)
	return err
}

// GetChain retrieves a chain by ID
func (r *MongoDBRepository) GetChain(ctx context.Context, chainID int) (map[string]interface{}, error) {
	var chain map[string]interface{}
	err := r.db.Collection("chains").FindOne(ctx, bson.M{"id": chainID}).Decode(&chain)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}
	return chain, nil
}

// GetAllChains retrieves all chains
func (r *MongoDBRepository) GetAllChains(ctx context.Context) ([]map[string]interface{}, error) {
	cursor, err := r.db.Collection("chains").Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var chains []map[string]interface{}
	if err := cursor.All(ctx, &chains); err != nil {
		return nil, err
	}

	return chains, nil
}

// Close closes the MongoDB connection
func (r *MongoDBRepository) Close(ctx context.Context) error {
	return r.client.Disconnect(ctx)
}

// Helper functions

func mongoDocToTransaction(doc map[string]interface{}) *models.Transaction {
	tx := &models.Transaction{
		ID:            doc["_id"].(primitive.ObjectID).Hex(),
		TxHash:        doc["tx_hash"].(string),
		WalletAddress: doc["wallet_address"].(string),
		ChainID:       int(doc["chain_id"].(int32)),
		Status:        doc["status"].(string),
		Amount:        doc["amount"].(string),
		ToAddress:     doc["to_address"].(string),
		FromAddress:   doc["from_address"].(string),
	}

	if tokenAddr, ok := doc["token_address"].(string); ok {
		tx.TokenAddress = &tokenAddr
	}
	if gasUsed, ok := doc["gas_used"].(string); ok {
		tx.GasUsed = &gasUsed
	}
	if gasPrice, ok := doc["gas_price"].(string); ok {
		tx.GasPrice = &gasPrice
	}
	if blockNum, ok := doc["block_number"].(int32); ok {
		blockNumInt := int(blockNum)
		tx.BlockNumber = &blockNumInt
	}
	if createdAt, ok := doc["created_at"].(primitive.DateTime); ok {
		tx.CreatedAt = createdAt.Time()
	}
	if updatedAt, ok := doc["updated_at"].(primitive.DateTime); ok {
		tx.UpdatedAt = updatedAt.Time()
	}

	return tx
}

func mongoDocToPortfolioSnapshot(doc map[string]interface{}) *models.PortfolioSnapshot {
	snapshot := &models.PortfolioSnapshot{
		ID:            doc["_id"].(primitive.ObjectID).Hex(),
		WalletAddress: doc["wallet_address"].(string),
		TotalUSD:      doc["total_usd"].(float64),
		ChainID:       int(doc["chain_id"].(int32)),
		NativeBalance: doc["native_balance"].(string),
	}

	if tokenBalances, ok := doc["token_balances"].(bson.M); ok {
		snapshot.TokenBalances = make(map[string]string)
		for k, v := range tokenBalances {
			snapshot.TokenBalances[k] = v.(string)
		}
	}

	if createdAt, ok := doc["created_at"].(primitive.DateTime); ok {
		snapshot.CreatedAt = createdAt.Time()
	}

	return snapshot
}
