package services

import (
	"bytes"
	"fmt"
	"html/template"

	"auth-service-go/internal/config"
	"auth-service-go/templates"

	"github.com/resend/resend-go/v2"
	"go.uber.org/zap"
)

type EmailService interface {
	SendMagicLink(email, link string) error
	SendOTP(email, otp string) error
}

type LogEmailService struct {
	logger *zap.Logger
}

func NewLogEmailService(logger *zap.Logger) *LogEmailService {
	return &LogEmailService{
		logger: logger,
	}
}

func (s *LogEmailService) SendMagicLink(email, link string) error {
	s.logger.Info("sending magic link email",
		zap.String("to", email),
		zap.String("link", link),
	)
	return nil
}

func (s *LogEmailService) SendOTP(email, otp string) error {
	s.logger.Info("sending OTP email",
		zap.String("to", email),
		zap.String("otp", otp),
	)
	return nil
}

type ResendEmailService struct {
	client        *resend.Client
	fromEmail     string
	appName       string
	appURL        string
	logger        *zap.Logger
	htmlTemplates *template.Template
	textTemplates *template.Template
}

func NewResendEmailService(cfg config.Config, logger *zap.Logger) *ResendEmailService {
	client := resend.NewClient(cfg.ResendAPIKey)

	htmlTemplates, err := templates.LoadHTMLTemplates()
	if err != nil {
		logger.Fatal("failed to parse HTML email templates", zap.Error(err))
	}

	textTemplates, err := templates.LoadTextTemplates()
	if err != nil {
		logger.Fatal("failed to parse text email templates", zap.Error(err))
	}

	return &ResendEmailService{
		client:        client,
		fromEmail:     cfg.ResendFromEmail,
		appName:       cfg.AppName,
		appURL:        cfg.AppURL,
		logger:        logger,
		htmlTemplates: htmlTemplates,
		textTemplates: textTemplates,
	}
}

func (s *ResendEmailService) SendMagicLink(email, link string) error {
	subject := "Seu link de acesso direto"

	data := struct {
		Title     string
		AppName   string
		Email     string
		MagicLink string
	}{
		Title:     "Magic Link",
		AppName:   s.appName,
		Email:     email,
		MagicLink: link,
	}

	var htmlBuffer bytes.Buffer
	if err := s.htmlTemplates.ExecuteTemplate(&htmlBuffer, "magic_link.html", data); err != nil {
		return fmt.Errorf("failed to execute HTML template: %w", err)
	}

	var textBuffer bytes.Buffer
	if err := s.textTemplates.ExecuteTemplate(&textBuffer, "magic_link.txt", data); err != nil {
		return fmt.Errorf("failed to execute text template: %w", err)
	}

	fromName := fmt.Sprintf("%s <%s>", s.appName, s.fromEmail)

	params := &resend.SendEmailRequest{
		From:    fromName,
		To:      []string{email},
		Subject: subject,
		Html:    htmlBuffer.String(),
		Text:    textBuffer.String(),
	}

	_, err := s.client.Emails.Send(params)
	if err != nil {
		return fmt.Errorf("failed to send magic link email: %w", err)
	}

	s.logger.Info("magic link email sent successfully",
		zap.String("to", email),
		zap.String("from", s.fromEmail),
	)
	return nil
}

func (s *ResendEmailService) SendOTP(email, otp string) error {
	subject := "Seu código de verificação"

	data := struct {
		Title   string
		AppName string
		Email   string
		OTP     string
	}{
		Title:   "Código de Verificação",
		AppName: s.appName,
		Email:   email,
		OTP:     otp,
	}

	var htmlBuffer bytes.Buffer
	if err := s.htmlTemplates.ExecuteTemplate(&htmlBuffer, "otp.html", data); err != nil {
		return fmt.Errorf("failed to execute HTML template: %w", err)
	}

	var textBuffer bytes.Buffer
	if err := s.textTemplates.ExecuteTemplate(&textBuffer, "otp.txt", data); err != nil {
		return fmt.Errorf("failed to execute text template: %w", err)
	}

	fromName := fmt.Sprintf("%s <%s>", s.appName, s.fromEmail)

	params := &resend.SendEmailRequest{
		From:    fromName,
		To:      []string{email},
		Subject: subject,
		Html:    htmlBuffer.String(),
		Text:    textBuffer.String(),
	}

	_, err := s.client.Emails.Send(params)
	if err != nil {
		return fmt.Errorf("failed to send OTP email: %w", err)
	}

	s.logger.Info("OTP email sent successfully",
		zap.String("to", email),
		zap.String("from", s.fromEmail),
	)
	return nil
}