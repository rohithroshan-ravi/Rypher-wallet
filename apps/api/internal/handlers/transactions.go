package handlers

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"github.com/rivex-wallet/api/internal/models"
	"github.com/rivex-wallet/api/internal/services"
)

type TransactionHandler struct {
	service *services.TransactionService
}

func NewTransactionHandler(service *services.TransactionService) *TransactionHandler {
	return &TransactionHandler{service: service}
}

func (h *TransactionHandler) CreateTransaction(c echo.Context) error {
	var tx models.Transaction
	if err := c.Bind(&tx); err != nil {
		return c.JSON(http.StatusBadRequest, models.APIResponse{
			Success: false,
			Error:   "Invalid request body",
		})
	}

	created, err := h.service.CreateTransaction(&tx)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, models.APIResponse{
			Success: false,
			Error:   err.Error(),
		})
	}

	return c.JSON(http.StatusCreated, models.APIResponse{
		Success: true,
		Data:    created,
	})
}

func (h *TransactionHandler) GetTransactions(c echo.Context) error {
	address := c.Param("address")
	
	transactions, err := h.service.GetTransactionsByAddress(address)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, models.APIResponse{
			Success: false,
			Error:   err.Error(),
		})
	}

	return c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Data:    transactions,
	})
}

func (h *TransactionHandler) GetTransaction(c echo.Context) error {
	address := c.Param("address")
	txHash := c.Param("txHash")
	
	tx, err := h.service.GetTransaction(address, txHash)
	if err != nil {
		return c.JSON(http.StatusNotFound, models.APIResponse{
			Success: false,
			Error:   "Transaction not found",
		})
	}

	return c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Data:    tx,
	})
}

func (h *TransactionHandler) UpdateTransactionStatus(c echo.Context) error {
	txHash := c.Param("txHash")
	
	var req struct {
		Status      string `json:"status"`
		BlockNumber *int   `json:"block_number,omitempty"`
		GasUsed     *string `json:"gas_used,omitempty"`
	}
	
	if err := c.Bind(&req); err != nil {
		return c.JSON(http.StatusBadRequest, models.APIResponse{
			Success: false,
			Error:   "Invalid request body",
		})
	}

	updated, err := h.service.UpdateTransactionStatus(txHash, req.Status, req.BlockNumber, req.GasUsed)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, models.APIResponse{
			Success: false,
			Error:   err.Error(),
		})
	}

	return c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Data:    updated,
	})
}
