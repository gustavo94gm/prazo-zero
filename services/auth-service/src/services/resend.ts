import { Resend } from "resend";
import { config } from "../config/index.js";

let resendInstance: Resend | null = null;

function getResendClient(): Resend {
  if (!resendInstance) {
    if (!config.email.resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    resendInstance = new Resend(config.email.resendApiKey);
  }
  return resendInstance;
}

export interface SendMagicLinkEmailParams {
  email: string;
  url: string;
  token: string;
}

export interface SendOTPEmailParams {
  email: string;
  otp: string;
  type: "sign-in" | "email-verification" | "forget-password";
}

export async function sendMagicLinkEmail({
  email,
  url,
}: SendMagicLinkEmailParams) {
  try {
    const resend = getResendClient();
    const { data, error } = await resend.emails.send({
      from: "Prazo Zero <no-reply@prazozero.com.br>",
      to: [email],
      subject: "Link de acesso - Prazo Zero",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin: 0;">Prazo Zero</h1>
            <p style="color: #666; margin: 5px 0 0 0;">Seu acesso rápido e seguro</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 8px; text-align: center;">
            <h2 style="color: #333; margin-top: 0;">Link de Acesso</h2>
            <p style="color: #666; margin-bottom: 30px;">
              Clique no botão abaixo para fazer login na sua conta:
            </p>
            
            <a href="${url}" 
               style="display: inline-block; padding: 14px 28px; background-color: #007bff; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; margin-bottom: 20px;">
              Fazer Login
            </a>
            
            <p style="color: #888; font-size: 14px; margin-bottom: 0;">
              Este link expira em 5 minutos por segurança.
            </p>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
            <p style="color: #888; font-size: 12px; margin: 0;">
              Se você não solicitou este login, pode ignorar este email com segurança.
            </p>
            <p style="color: #888; font-size: 12px; margin: 5px 0 0 0;">
              © 2024 Prazo Zero. Todos os direitos reservados.
            </p>
          </div>
        </div>
      `,
      text: `
        Prazo Zero - Link de Acesso
        
        Clique no link abaixo para fazer login na sua conta:
        ${url}
        
        Este link expira em 5 minutos por segurança.
        
        Se você não solicitou este login, pode ignorar este email com segurança.
      `,
    });

    if (error) {
      console.error("Erro ao enviar magic link:", error);
      throw new Error("Falha ao enviar email");
    }

    console.log("Magic link enviado com sucesso:", data);
    return { success: true };
  } catch (error) {
    console.error("Erro ao enviar magic link:", error);
    throw error;
  }
}

export async function sendOTPEmail({ email, otp, type }: SendOTPEmailParams) {
  const subjects = {
    "sign-in": "Seu código de acesso - Prazo Zero",
    "email-verification": "Verificação de email - Prazo Zero",
    "forget-password": "Recuperação de senha - Prazo Zero",
  };

  const titles = {
    "sign-in": "Código de Acesso",
    "email-verification": "Verificação de Email",
    "forget-password": "Recuperação de Senha",
  };

  const descriptions = {
    "sign-in": "Use o código abaixo para fazer login na sua conta:",
    "email-verification": "Use o código abaixo para verificar seu email:",
    "forget-password": "Use o código abaixo para recuperar sua senha:",
  };

  try {
    const resend = getResendClient();
    const { data, error } = await resend.emails.send({
      from: "Prazo Zero <no-reply@prazozero.com.br>",
      to: [email],
      subject: subjects[type],
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #333; margin: 0;">Prazo Zero</h1>
            <p style="color: #666; margin: 5px 0 0 0;">Seu acesso rápido e seguro</p>
          </div>
          
          <div style="background: #f8f9fa; padding: 30px; border-radius: 8px; text-align: center;">
            <h2 style="color: #333; margin-top: 0;">${titles[type]}</h2>
            <p style="color: #666; margin-bottom: 30px;">
              ${descriptions[type]}
            </p>
            
            <div style="display: inline-block; padding: 20px 30px; background: white; border: 2px dashed #007bff; border-radius: 8px; margin-bottom: 20px;">
              <span style="font-size: 32px; font-weight: bold; color: #007bff; letter-spacing: 8px;">
                ${otp}
              </span>
            </div>
            
            <p style="color: #888; font-size: 14px; margin-bottom: 0;">
              Este código expira em 5 minutos por segurança.
            </p>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
            <p style="color: #888; font-size: 12px; margin: 0;">
              Se você não solicitou este código, pode ignorar este email com segurança.
            </p>
            <p style="color: #888; font-size: 12px; margin: 5px 0 0 0;">
              © 2024 Prazo Zero. Todos os direitos reservados.
            </p>
          </div>
        </div>
      `,
      text: `
        Prazo Zero - ${titles[type]}
        
        ${descriptions[type]}
        
        Seu código: ${otp}
        
        Este código expira em 5 minutos por segurança.
        
        Se você não solicitou este código, pode ignorar este email com segurança.
      `,
    });

    if (error) {
      console.error("Erro ao enviar OTP:", error);
      throw new Error("Falha ao enviar email");
    }

    console.log("OTP enviado com sucesso:", data);
    return { success: true };
  } catch (error) {
    console.error("Erro ao enviar OTP:", error);
    throw error;
  }
}
