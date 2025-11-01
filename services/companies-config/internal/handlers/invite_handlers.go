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

func (s *Server) handleCreateInvite(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling create invite request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]

	if err := s.checkCompanyOwnership(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User is not the owner of the company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	var req struct {
		Email string `json:"email"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		logger.Warn("Invalid JSON in create invite request", zap.Error(err))
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if req.Email == "" {
		logger.Warn("Missing email in create invite request")
		http.Error(w, "Email is required", http.StatusBadRequest)
		return
	}

	logger.Debug("Creating invite",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID),
		zap.String("invitee_email", req.Email))

	invite, err := s.inviteService.CreateInvite(r.Context(), companyID, req.Email, user.ID, s.cfg.InviteExpiryHours)
	if err != nil {
		logger.Error("Failed to create invite", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to create invite: %v", err), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	if err := json.NewEncoder(w).Encode(invite); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Info("Successfully created invite",
		zap.String("company_id", companyID),
		zap.String("invite_id", invite.ID.String()),
		zap.String("invitee_email", invite.Email))
}

func (s *Server) handleListInvites(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling list invites request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]

	if err := s.checkCompanyAccess(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User does not have access to company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	page, _ := strconv.Atoi(r.URL.Query().Get("page"))
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	status := r.URL.Query().Get("status")

	if page <= 0 {
		page = 1
	}
	if limit <= 0 {
		limit = 10
	}

	logger.Debug("Listing invites",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID),
		zap.Int("page", page),
		zap.Int("limit", limit),
		zap.String("status", status))

	invites, err := s.inviteService.ListInvites(r.Context(), companyID, page, limit, status)
	if err != nil {
		logger.Error("Failed to list invites", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to list invites: %v", err), http.StatusInternalServerError)
		return
	}

	total, err := s.inviteService.Count(r.Context(), companyID, status)
	if err != nil {
		logger.Error("Failed to count invites", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to count invites: %v", err), http.StatusInternalServerError)
		return
	}

	response := map[string]interface{}{
		"data": invites,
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

	logger.Debug("Successfully listed invites",
		zap.String("company_id", companyID),
		zap.Int("count", len(invites)))
}

func (s *Server) handleRevokeInvite(w http.ResponseWriter, r *http.Request) {
	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}
	logger.Info("Handling revoke invite request", zap.String("user_id", user.ID))

	vars := mux.Vars(r)
	companyID := vars["id"]
	inviteID := vars["invite_id"]

	if err := s.checkCompanyOwnership(r.Context(), user.ID, companyID); err != nil {
		logger.Error("User is not the owner of the company", zap.String("user_id", user.ID), zap.String("company_id", companyID))
		http.Error(w, "Forbidden", http.StatusForbidden)
		return
	}

	logger.Debug("Revoking invite",
		zap.String("user_id", user.ID),
		zap.String("company_id", companyID),
		zap.String("invite_id", inviteID))

	if err := s.inviteService.RevokeInvite(r.Context(), companyID, inviteID); err != nil {
		logger.Error("Failed to revoke invite", zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to revoke invite: %v", err), http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)

	logger.Info("Successfully revoked invite",
		zap.String("company_id", companyID),
		zap.String("invite_id", inviteID))
}

func (s *Server) handleGetInviteByToken(w http.ResponseWriter, r *http.Request) {
	logger.Debug("Handling get invite by token request")

	vars := mux.Vars(r)
	token := vars["token"]

	logger.Debug("Getting invite by token", zap.String("token", token))

	invite, err := s.inviteService.GetInviteByToken(r.Context(), token)
	if err != nil {
		logger.Warn("Invite not found or invalid",
			zap.String("token", token),
			zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to get invite: %v", err), http.StatusNotFound)
		return
	}

	company, err := s.companyService.GetCompany(r.Context(), invite.CompanyID.String())
	if err != nil {
		logger.Error("Failed to get company for invite",
			zap.String("company_id", invite.CompanyID.String()),
			zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to get company: %v", err), http.StatusInternalServerError)
		return
	}

	var invitedBy string
	inviter, err := s.memberService.GetByUserIDAndCompany(r.Context(), invite.InvitedBy, invite.CompanyID.String())
	if err != nil {
		logger.Warn("Could not find inviter's name", zap.Error(err))
		invitedBy = "Unknown"
	} else {
		invitedBy = inviter.DisplayName
	}

	response := map[string]interface{}{
		"id":           invite.ID,
		"company_id":   invite.CompanyID,
		"company_name": company.Name,
		"email":        invite.Email,
		"invited_by":   invitedBy,
		"status":       invite.Status,
		"expires_at":   invite.ExpiresAt,
		"created_at":   invite.CreatedAt,
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(response); err != nil {
		logger.Error("Failed to encode response", zap.Error(err))
		http.Error(w, "Failed to encode response", http.StatusInternalServerError)
		return
	}

	logger.Debug("Successfully retrieved invite",
		zap.String("invite_id", invite.ID.String()),
		zap.String("company_id", invite.CompanyID.String()))
}

func (s *Server) handleAcceptInvite(w http.ResponseWriter, r *http.Request) {
	logger.Info("Handling accept invite request")

	user, err := middleware.GetUserFromContext(r.Context())
	if err != nil {
		logger.Error("Failed to get user from context", zap.Error(err))
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	vars := mux.Vars(r)
	token := vars["token"]

	logger.Debug("Accepting invite",
		zap.String("user_id", user.ID),
		zap.String("token", token))

	_, err = s.inviteService.AcceptInvite(r.Context(), token, user.ID)
	if err != nil {
		logger.Warn("Failed to accept invite",
			zap.String("user_id", user.ID),
			zap.String("token", token),
			zap.Error(err))
		http.Error(w, fmt.Sprintf("Failed to accept invite: %v", err), http.StatusBadRequest)
		return
	}

	w.WriteHeader(http.StatusNoContent)

	logger.Info("Successfully accepted invite",
		zap.String("user_id", user.ID),
		zap.String("token", token))
}