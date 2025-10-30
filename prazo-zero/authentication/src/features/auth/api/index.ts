export { authClient } from '@/features/auth/api/auth-client';
export { checkEmail } from '@/features/auth/api/check-email';
export { sendMagicLink } from '@/features/auth/api/send-magic-link';
export { sendOTP } from '@/features/auth/api/send-otp';
export { signUp } from '@/features/auth/api/sign-up';
export { verifyMagicLink } from '@/features/auth/api/verify-magic-link';
export { verifyOTP } from '@/features/auth/api/verify-otp';
export {
  signInWithProvider,
  type SupportedProvider,
} from '@/features/auth/api/sign-in-provider';
