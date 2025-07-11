import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";
import { emailOTP } from "better-auth/plugins";
import { sendMagicLinkEmail, sendOTPEmail } from "./resend";

export const auth = betterAuth({
  database: new Pool({
    connectionString: process.env.DATABASE_URL,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    disableSignUp: true, // Desabilita o registro automático durante o login
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      disableSignUp: false, // Desabilita o registro automático para Google OAuth
    },
  },

  baseURL: process.env.BETTER_AUTH_URL,

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 dias
    updateAge: 60 * 60 * 24, // 1 dia
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // 5 minutos
    },
  },

  user: {
    additionalFields: {
      firstName: {
        type: "string",
        required: false,
      },
      lastName: {
        type: "string",
        required: false,
      },
      avatar: {
        type: "string",
        required: false,
      },
    },
  },

  plugins: [
    magicLink({
      sendMagicLink: async ({ email, token, url }) => {
        try {
          await sendMagicLinkEmail({ email, url, token });
          console.log("Magic link enviado com sucesso para:", email);
        } catch (error) {
          console.error("Erro ao enviar magic link:", error);
          throw new Error("Falha ao enviar email");
        }
      },
      expiresIn: 300, // 5 minutos
      disableSignUp: true, // Desabilita o registro automático via magic link
    }),
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        try {
          await sendOTPEmail({ email, otp, type });
          console.log("OTP enviado com sucesso para:", email);
        } catch (error) {
          console.error("Erro ao enviar OTP:", error);
          throw new Error("Falha ao enviar email");
        }
      },
      otpLength: 6,
      expiresIn: 300, // 5 minutos
      allowedAttempts: 3,
      disableSignUp: true, // Desabilita o registro automático via OTP
    }),
    nextCookies(), // Importante: deve ser o último plugin no array
  ],

  trustedOrigins: [
    "http://localhost:3000",
    "https://prazozero.com.br",
    "https://accounts.google.com",
    "http://localhost:3001",
  ],

  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    crossSubDomainCookies: {
      enabled: false,
    },
  },
});
