package services

import (
	"fmt"

	"auth-service-go/internal/config"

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
	client    *resend.Client
	fromEmail string
	appName   string
	appURL    string
	logger    *zap.Logger
}

func NewResendEmailService(cfg config.Config, logger *zap.Logger) *ResendEmailService {
	client := resend.NewClient(cfg.ResendAPIKey)

	return &ResendEmailService{
		client:    client,
		fromEmail: cfg.ResendFromEmail,
		appName:   cfg.AppName,
		appURL:    cfg.AppURL,
		logger:    logger,
	}
}

func (s *ResendEmailService) SendMagicLink(email, link string) error {
	subject := ("Seu link de acesso direto")

	htmlContent := fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Magic Link - %s</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 40px 20px; background-color: #f5f5f5; }
        .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 10px; border: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
        .header { text-align: center; margin-bottom: 30px; color: #2d5f3f; }
        .button { display: inline-block; background: #2d5f3f; color: white !important; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; }
        .button:hover { background: #3d7f5f; }
        .footer { margin-top: 30px; font-size: 12px; color: #666; border-top: 1px solid #e0e0e0; padding-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Acesso Rápido</h1>
            <h2>%s</h2>
        </div>
        
        <p>Olá!</p>
        
        <p>Recebemos uma solicitação para acessar sua conta. Clique no botão abaixo para fazer login instantaneamente:</p>
        
        <p style="text-align: center; margin: 30px 0;">
            <a href="%s" class="button">Acessar Minha Conta</a>
        </p>
        
        <p><strong>Importante:</strong></p>
        <ul style="color: #555;">
            <li>Este link é válido por apenas 15 minutos</li>
            <li>Só pode ser usado uma vez</li>
            <li>Se você não solicitou este acesso, ignore este email</li>
            <li>Se você responder este email, não seremos notificados. Para suporte, entre em contato através deste <a href="https://prazozero.com.br/#contact">link</a></li>
            </ul>
        
        <div class="footer">
            <p>Este email foi enviado para: %s</p>
        </div>
    </div>
</body>
</html>`, s.appName, s.appName, link, email)

	textContent := fmt.Sprintf(`
Acesso Rápido - %s

Olá!

Recebemos uma solicitação para acessar sua conta. Use o link abaixo para fazer login:

%s

IMPORTANTE:
- Este link é válido por apenas 15 minutos
- Só pode ser usado uma vez  
- Se você não solicitou este acesso, ignore este email

Este email foi enviado para: %s
`, s.appName, link, email)

	fromName := fmt.Sprintf("%s <%s>", s.appName, s.fromEmail)
	
	params := &resend.SendEmailRequest{
		From:    fromName,
		To:      []string{email},
		Subject: subject,
		Html:    htmlContent,
		Text:    textContent,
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

	htmlContent := fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Código de Verificação - %s</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 40px 20px; background-color: #f5f5f5; }
        .container { max-width: 500px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 10px; border: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
        .header { text-align: center; margin-bottom: 30px; color: #2d5f3f; }
        .otp-code { font-size: 42px; font-weight: bold; color: #2d5f3f; background: #ffffff; padding: 25px; border: 3px dashed #2d5f3f; border-radius: 10px; text-align: center; letter-spacing: 10px; margin: 30px 0; box-shadow: 0 2px 8px rgba(45, 95, 63, 0.1); }
        .footer { margin-top: 30px; font-size: 12px; color: #666; border-top: 1px solid #e0e0e0; padding-top: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Código de Verificação</h1>
            <h2>%s</h2>
        </div>
        
        <p>Olá!</p>
        
        <p>Seu código de verificação é:</p>
        
        <div class="otp-code">%s</div>
        
        <p><strong>Importante:</strong></p>
        <ul style="color: #555;">
            <li>Este código é válido por apenas 5 minutos</li>
            <li>Só pode ser usado uma vez</li>
            <li>Digite este código na tela de login para acessar sua conta</li>
            <li>Se você não solicitou este código, ignore este email</li>
            <li>Se você responder este email, não seremos notificados. Para suporte, entre em contato através deste <a href="https://prazozero.com.br/#contact">link</a></li>
        </ul>
        
        <div class="footer">
            <p>Este email foi enviado para: %s</p>
        </div>
    </div>
</body>
</html>`, s.appName, s.appName, otp, email)

	textContent := fmt.Sprintf(`
Código de Verificação - %s

Olá!

Seu código de verificação é: %s

IMPORTANTE:
- Este código é válido por apenas 5 minutos
- Só pode ser usado uma vez
- Digite este código na tela de login para acessar sua conta
- Se você não solicitou este código, ignore este email

Este email foi enviado para: %s
`, s.appName, otp, email)

	fromName := fmt.Sprintf("%s <%s>", s.appName, s.fromEmail)
	
	params := &resend.SendEmailRequest{
		From:    fromName,
		To:      []string{email},
		Subject: subject,
		Html:    htmlContent,
		Text:    textContent,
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