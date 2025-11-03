import { Routes, Route, Navigate } from 'react-router-dom';
import {
  SignInPage,
  SignUpPage,
  VerifyMagicLinkPage,
  VerifyOTPPage,
  OAuthCallbackPage,
} from '@/features/auth';

export function App() {
  return (
    <Routes>
      <Route path='/sign-in' element={<SignInPage />} />
      <Route path='/sign-up' element={<SignUpPage />} />
      <Route path='/verify-magic-link' element={<VerifyMagicLinkPage />} />
      <Route path='/verify-otp' element={<VerifyOTPPage />} />
      <Route path='/auth/callback' element={<OAuthCallbackPage />} />
      <Route path='/' element={<Navigate to='/sign-in' replace />} />
    </Routes>
  );
}
