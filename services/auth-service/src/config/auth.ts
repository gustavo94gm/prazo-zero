import { betterAuth } from 'better-auth';
import { emailOTP, magicLink, jwt } from 'better-auth/plugins';
import { Pool } from 'pg';
import { config } from './index.js';
import { sendOTPEmail, sendMagicLinkEmail } from '../services/resend.js';

const pool = new Pool({
  connectionString: config.database.url,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export const auth = betterAuth({
  database: pool,
  baseURL: 'http://localhost:8000',
  basePath: '/api/v1/auth',
  secret: config.auth.secret,
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  plugins: [
    emailOTP({
      sendVerificationOTP: async ({ email, otp, type }) => {
        console.log(`Sending OTP ${otp} to ${email} for ${type}`);
        try {
          await sendOTPEmail({ email, otp, type });
          console.log(`OTP sent successfully to ${email}`);
        } catch (error) {
          console.error(`Failed to send OTP to ${email}:`, error);
          throw error;
        }
      },
      expiresIn: 300,
      allowedAttempts: 10,
    }),
    magicLink({
      sendMagicLink: async ({ email, token, url }, request) => {
        console.log(`Sending magic link to ${email}: ${url}`);
        try {
          await sendMagicLinkEmail({ email, url, token });
          console.log(`Magic link sent successfully to ${email}`);
        } catch (error) {
          console.error(`Failed to send magic link to ${email}:`, error);
          throw error;
        }
      },
      expiresIn: 300,
    }),
    jwt({
      jwt: {
        audience: 'prazo-zero-app',
        expirationTime: '15m',
        definePayload: ({ user }) => ({
          sub: user.id,
          email: user.email,
          name: user.name,
          iat: Math.floor(Date.now() / 1000),
        }),
      },
      jwks: {
        keyPairConfig: {
          alg: 'RS256',
        },
      },
    }),
  ],
  trustedOrigins: [
    'http://localhost:3001',
    'http://localhost:3000',
    'http://localhost:3002',
    'http://localhost:4000',
    'http://localhost:4001',
    'http://localhost:8000',
    ...config.cors.origins,
  ],
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  advanced: {
    crossSubDomainCookies: {
      enabled: true,
      domain: 'localhost',
    },
    cookiePrefix: 'better-auth',
  },
  socialProviders: {
    google: {
      clientId: config.oauth.google.clientId || '',
      clientSecret: config.oauth.google.clientSecret || '',
    },
  },
});
