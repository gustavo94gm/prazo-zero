package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
	"go.uber.org/zap"

	"persons-config/internal/logger"
	"persons-config/internal/middleware"
)

func (s *Server) handleListMembers(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling list members request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]

	if err := s.checkCompanyAccess(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User does not have access to company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	page, _ := strconv.Atoi(r.URL.Query().Get("page"))
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	search := r.URL.Query().Get("search")

	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	logger.Debug("Listing members",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID),
		zap.Int("page", page),
		zap.Int("limit", limit),
		zap.String("search", search))

	members, err := s.memberService.ListMembers(r.Context(), companyID, page, limit, search)
	if err != nil {
		logger.Error("Failed to list members", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to list members: %v", err), http.StatusInternalServerError)
		return
	}

	total, err := s.memberService.Count(r.Context(), companyID, search)
	if err != nil {
		logger.Error("Failed to count members", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to count members: %v", err), http.StatusInternalServerError)
		return
	}

	response := map[string]interface{}{
		"data": members,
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

	logger.Debug("Successfully listed members",
		zap.String("company_id", companyID),
		zap.Int("count", len(members)))
}

func (s *Server) handleAddMember(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling add member request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]

	if err := s.checkCompanyOwnership(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User is not the owner of the company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	var req struct {
		UserID      string `json:"user_id"`
		Email       string `json:"email"`
		DisplayName string `json:"display_name"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		logger.Warn("Invalid JSON in add member request", zap.Error(err))
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if req.UserID == "" || req.Email == "" {
		logger.Warn("Missing required fields in add member request")
		http.Error(w, "User ID and email are required", http.StatusBadRequest)
		return
	}

	logger.Debug("Adding member",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID),
		zap.String("member_user_id", req.UserID),
		zap.String("member_email", req.Email))

	member, err := s.memberService.AddMember(r.Context(), companyID, req.UserID, req.Email, req.DisplayName)
	if err != nil {
		logger.Error("Failed to add member", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to add member: %v", err), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	if err := json.NewEncoder(w).Encode(member); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Info("Successfully added member",
		zap.String("company_id", companyID),
		zap.String("member_id", member.ID.String()),
		zap.String("member_user_id", member.UserID),
		zap.String("member_email", member.Email))
}

func (s *Server) handleUpdateMember(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling update member request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]
	memberID := vars["member_id"]

	if err := s.checkCompanyOwnership(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User is not the owner of the company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	var updates map[string]interface{}
	if err := json.NewDecoder(r.Body).Decode(&updates); err != nil {
		logger.Warn("Invalid JSON in update member request", zap.Error(err))
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	logger.Debug("Updating member",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID),
		zap.String("member_id", memberID))

	updatedMember, err := s.memberService.UpdateMember(r.Context(), companyID, memberID, updates)
	if err != nil {
		logger.Error("Failed to update member", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to update member: %v", err), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(updatedMember); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Info("Successfully updated member",
		zap.String("company_id", companyID),
		zap.String("member_id", updatedMember.ID.String()))
}

func (s *Server) handleRemoveMember(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling remove member request",
		zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]
	memberID := vars["member_id"]

	if err := s.checkCompanyOwnership(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User is not the owner of the company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	logger.Debug("Removing member",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID),
		zap.String("member_id", memberID))

	if err := s.memberService.RemoveMember(r.Context(), companyID, memberID); err != nil {
		logger.Error("Failed to remove member", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to remove member: %v", err), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)

	logger.Info("Successfully removed member",
		zap.String("company_id", companyID),
		zap.String("member_id", memberID))
}

func (s *Server) checkCompanyAccess(ctx context.Context, userID, companyID string) error {
	company, err := s.companyService.GetCompany(ctx, companyID)
	if err != nil {
		return fmt.Errorf("company not found")
	}

	if company.OwnerID == userID {
		return nil
	}

	_, err = s.memberService.GetByUserIDAndCompany(ctx, userID, companyID)
	if err != nil {
		return fmt.Errorf("forbidden")
	}

	return nil
}

func (s *Server) checkCompanyOwnership(ctx context.Context, userID, companyID string) error {
	company, err := s.companyService.GetCompany(ctx, companyID)
	if err != nil {
		return fmt.Errorf("company not found")
	}

	if company.OwnerID != userID {
		return fmt.Errorf("forbidden")
	}

	return nil
}