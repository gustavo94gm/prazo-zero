package services

import (
	"fmt"
	"log"

	"auth-service-go/internal/config"

	"github.com/resend/resend-go/v2"
)

type EmailService interface {
	SendMagicLink(email, link string) error
	SendOTP(email, otp string) error
}

type LogEmailService struct{}

func NewLogEmailService() *LogEmailService {
	return &LogEmailService{}
}

func (s *LogEmailService) SendMagicLink(email, link string) error {
	log.Printf("---- SENDING MAGIC LINK ----\n")
	log.Printf("TO: %s\n", email)
	log.Printf("LINK: %s\n", link)
	log.Printf("---------------------------\n")
	return nil
}

func (s *LogEmailService) SendOTP(email, otp string) error {
	log.Printf("---- SENDING OTP ----\n")
	log.Printf("TO: %s\n", email)
	log.Printf("OTP: %s\n", otp)
	log.Printf("----------------------\n")
	return nil
}

type ResendEmailService struct {
	client    *resend.Client
	fromEmail string
	appName   string
	appURL    string
}

func NewResendEmailService(cfg config.Config) *ResendEmailService {
	client := resend.NewClient(cfg.ResendAPIKey)

	return &ResendEmailService{
		client:    client,
		fromEmail: cfg.ResendFromEmail,
		appName:   cfg.AppName,
		appURL:    cfg.AppURL,
	}
}

func (s *ResendEmailService) SendMagicLink(email, link string) error {
	subject := fmt.Sprintf("🔐 Acesse sua conta no %s", s.appName)

	htmlContent := fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Magic Link - %s</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .container { background: #f9f9f9; padding: 30px; border-radius: 10px; }
        .header { text-align: center; margin-bottom: 30px; }
        .button { display: inline-block; background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; }
        .footer { margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 Acesso Rápido</h1>
            <h2>%s</h2>
        </div>
        
        <p>Olá!</p>
        
        <p>Recebemos uma solicitação para acessar sua conta. Clique no botão abaixo para fazer login instantaneamente:</p>
        
        <p style="text-align: center; margin: 30px 0;">
            <a href="%s" class="button">🚀 Acessar Minha Conta</a>
        </p>
        
        <p><strong>⚠️ Importante:</strong></p>
        <ul>
            <li>Este link é válido por apenas 15 minutos</li>
            <li>Só pode ser usado uma vez</li>
            <li>Se você não solicitou este acesso, ignore este email</li>
        </ul>
        
        <div class="footer">
            <p>Este email foi enviado para: %s</p>
            <p>Se você não solicitou este login, pode ignorar este email com segurança.</p>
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

	params := &resend.SendEmailRequest{
		From:    s.fromEmail,
		To:      []string{email},
		Subject: subject,
		Html:    htmlContent,
		Text:    textContent,
	}

	_, err := s.client.Emails.Send(params)
	if err != nil {
		return fmt.Errorf("failed to send magic link email: %w", err)
	}

	log.Printf("Magic link email sent successfully to %s", email)
	return nil
}

func (s *ResendEmailService) SendOTP(email, otp string) error {
	subject := fmt.Sprintf("🔢 Seu código de verificação - %s", s.appName)

	htmlContent := fmt.Sprintf(`
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Código de Verificação - %s</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
        .container { background: #f9f9f9; padding: 30px; border-radius: 10px; }
        .header { text-align: center; margin-bottom: 30px; }
        .otp-code { font-size: 36px; font-weight: bold; color: #007bff; background: white; padding: 20px; border-radius: 10px; text-align: center; letter-spacing: 8px; margin: 20px 0; }
        .footer { margin-top: 30px; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔢 Código de Verificação</h1>
            <h2>%s</h2>
        </div>
        
        <p>Olá!</p>
        
        <p>Seu código de verificação é:</p>
        
        <div class="otp-code">%s</div>
        
        <p><strong>⚠️ Importante:</strong></p>
        <ul>
            <li>Este código é válido por apenas 5 minutos</li>
            <li>Só pode ser usado uma vez</li>
            <li>Digite este código na tela de login para acessar sua conta</li>
            <li>Se você não solicitou este código, ignore este email</li>
        </ul>
        
        <div class="footer">
            <p>Este email foi enviado para: %s</p>
            <p>Se você não solicitou este código, pode ignorar este email com segurança.</p>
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

	params := &resend.SendEmailRequest{
		From:    s.fromEmail,
		To:      []string{email},
		Subject: subject,
		Html:    htmlContent,
		Text:    textContent,
	}

	_, err := s.client.Emails.Send(params)
	if err != nil {
		return fmt.Errorf("failed to send OTP email: %w", err)
	}

	log.Printf("OTP email sent successfully to %s", email)
	return nil
}