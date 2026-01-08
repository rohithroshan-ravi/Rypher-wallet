package handlers

import (
	"net/http"

	"github.com/labstack/echo/v4"
	"github.com/rivex-wallet/api/internal/models"
)

type HealthHandler struct{}

func NewHealthHandler() *HealthHandler {
	return &HealthHandler{}
}

func (h *HealthHandler) Health(c echo.Context) error {
	return c.JSON(http.StatusOK, models.APIResponse{
		Success: true,
		Data: map[string]string{
			"status":  "ok",
			"service": "rivex-api",
			"version": "1.0.0",
		},
	})
}
