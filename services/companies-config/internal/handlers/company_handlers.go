package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
	"go.uber.org/zap"

	"persons-config/internal/logger"
	"persons-config/internal/middleware"
)

func (s *Server) handleListCompanies(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling list companies request", zap.String("user_id", user.ID))

	page, _ := strconv.Atoi(r.URL.Query().Get("page"))
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	search := r.URL.Query().Get("search")

	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	logger.Debug("Listing companies",
		zap.String("user_id", user.ID),
		zap.Int("page", page),
		zap.Int("limit", limit),
		zap.String("search", search))

	companies, err := s.companyService.ListCompanies(r.Context(), user.ID, page, limit, search)
	if err != nil {
		logger.Error("Failed to list companies", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to list companies: %v", err), http.StatusInternalServerError)
		return
	}

	total, err := s.companyService.Count(r.Context(), user.ID, search)
	if err != nil {
		logger.Error("Failed to count companies", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to count companies: %v", err), http.StatusInternalServerError)
		return
	}

	response := map[string]interface{}{
		"data": companies,
		"pagination": map[string]interface{}{
			"page":  page,
			"limit": limit,
			"total": total,
		},
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(response); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Debug("Successfully listed companies",
		zap.String("user_id", user.ID),
		zap.Int("count", len(companies)))
}

func (s *Server) handleCreateCompany(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling create company request", zap.String("user_id", user.ID))

	var req struct {
		Name string `json:"name"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		logger.Warn("Invalid JSON in create company request", zap.Error(err))
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if req.Name == "" {
		logger.Warn("Missing company name in create company request")
		http.Error(w, "Company name is required", http.StatusBadRequest)
		return
	}

	logger.Debug("Creating company",
		zap.String("user_id", user.ID),
		zap.String("company_name", req.Name))

	company, err := s.companyService.CreateCompany(r.Context(), req.Name, user.ID)
	if err != nil {
		logger.Error("Failed to create company", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to create company: %v", err), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	if err := json.NewEncoder(w).Encode(company); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Info("Successfully created company",
		zap.String("company_id", company.ID.String()),
		zap.String("company_name", company.Name))
}

func (s *Server) handleGetCompany(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling get company request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]

	logger.Debug("Getting company",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID))

	company, err := s.companyService.GetCompany(r.Context(), companyID)
	if err != nil {
		logger.Warn("Company not found",
			zap.String("company_id", companyID),
			zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to get company: %v", err), http.StatusNotFound)
		return
	}

	if err := s.checkCompanyAccess(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User does not have access to company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(company); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Debug("Successfully retrieved company",
		zap.String("company_id", company.ID.String()))
}

func (s *Server) handleUpdateCompany(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling update company request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]

	logger.Debug("Updating company",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID))

	if err := s.checkCompanyOwnership(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User is not the owner of the company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	var updates map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&updates); err != nil {
		logger.Warn("Invalid JSON in update company request", zap.Error(err))
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	updatedCompany, err := s.companyService.UpdateCompany(r.Context(), companyID, updates)
	if err != nil {
		logger.Error("Failed to update company", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to update company: %v", err), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(updatedCompany); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Info("Successfully updated company",
		zap.String("company_id", updatedCompany.ID.String()))
}

func (s *Server) handleDeleteCompany(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling delete company request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]

	logger.Debug("Deleting company",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID))

	if err := s.checkCompanyOwnership(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User is not the owner of the company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	if err := s.companyService.DeleteCompany(r.Context(), companyID); err != nil {
		logger.Error("Failed to delete company", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to delete company: %v", err), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)

	logger.Info("Successfully deleted company",
		zap.String("company_id", companyID))
}