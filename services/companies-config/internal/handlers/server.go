package handlers

import (
	"context"
	"fmt"
	"net/http"

	"github.com/gorilla/mux"
	"go.uber.org/zap"

	"persons-config/internal/config"
	"persons-config/internal/logger"
	"persons-config/internal/middleware"
	"persons-config/internal/repositories"
	"persons-config/internal/services"
)

type Server struct {
	httpServer     *http.Server
	cfg            *config.Config
	companyService *services.CompanyService
	memberService  *services.MemberService
	inviteService  *services.InviteService
	companyRepo    *repositories.CompanyRepository
}

func NewServer(cfg *config.Config, dbClient *repositories.DatabaseClient) *Server {
	companyRepo := repositories.NewCompanyRepository(dbClient)
	memberRepo := repositories.NewMemberRepository(dbClient)
	inviteRepo := repositories.NewInviteRepository(dbClient)

	companyService := services.NewCompanyService(companyRepo)
	memberService := services.NewMemberService(memberRepo, companyRepo)
	inviteService := services.NewInviteService(inviteRepo, memberRepo, companyRepo)

	server := &Server{
		cfg:            cfg,
		companyService: companyService,
		memberService:  memberService,
		inviteService:  inviteService,
		companyRepo:    companyRepo,
	}

	router := mux.NewRouter()
	server.setupRoutes(router)

	server.httpServer = &http.Server{
		Addr:    fmt.Sprintf(":%s", cfg.Port),
		Handler: router,
	}

	return server
}

func (s *Server) setupRoutes(router *mux.Router) {
	router.Use(middleware.LoggingMiddleware)
	router.Use(middleware.AuthMiddleware(s.cfg))

	apiRouter := router.PathPrefix("/api").Subrouter()

	apiRouter.HandleFunc("/companies", s.handleListCompanies).Methods("GET")
	apiRouter.HandleFunc("/companies", s.handleCreateCompany).Methods("POST")
	apiRouter.HandleFunc("/companies/{id}", s.handleGetCompany).Methods("GET")
	apiRouter.HandleFunc("/companies/{id}", s.handleUpdateCompany).Methods("PUT")
	apiRouter.HandleFunc("/companies/{id}", s.handleDeleteCompany).Methods("DELETE")

	apiRouter.HandleFunc("/companies/{id}/members", s.handleListMembers).Methods("GET")
	apiRouter.HandleFunc("/companies/{id}/members", s.handleAddMember).Methods("POST")
	apiRouter.HandleFunc("/companies/{id}/members/{member_id}", s.handleUpdateMember).Methods("PUT")
	apiRouter.HandleFunc("/companies/{id}/members/{member_id}", s.handleRemoveMember).Methods("DELETE")

	apiRouter.HandleFunc("/companies/{id}/invites", s.handleCreateInvite).Methods("POST")
	apiRouter.HandleFunc("/companies/{id}/invites", s.handleListInvites).Methods("GET")
	apiRouter.HandleFunc("/companies/{id}/invites/{invite_id}", s.handleRevokeInvite).Methods("DELETE")
	apiRouter.HandleFunc("/invites/{token}", s.handleGetInviteByToken).Methods("GET")
	apiRouter.HandleFunc("/invites/{token}/accept", s.handleAcceptInvite).Methods("POST")
}

func (s *Server) Start() error {
	logger.Info("Starting server", zap.String("port", s.cfg.Port))
	return s.httpServer.ListenAndServe()
}

func (s *Server) Stop(ctx context.Context) error {
	logger.Info("Stopping server")
	return s.httpServer.Shutdown(ctx)
}