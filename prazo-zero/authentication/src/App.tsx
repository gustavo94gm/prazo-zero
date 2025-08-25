import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { useEffect } from 'react';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import VerifyMagicLinkPage from './pages/VerifyMagicLinkPage';
import VerifyOTPPage from './pages/VerifyOTPPage';
import { Toaster } from 'sonner';
import authClient from './lib/auth-config';

function App() {
  useEffect(() => {
    const checkOAuthRedirect = async () => {
      const oauthPending = localStorage.getItem('oauth_redirect_pending');

      if (oauthPending && authClient.isAuthenticated()) {
        localStorage.removeItem('oauth_redirect_pending');

        const inventoryUrl = import.meta.env.VITE_INVENTORY_URL || '/inventory';
        window.location.href = inventoryUrl;
      }
    };

    checkOAuthRedirect();
  }, []);

  return (
    <Router basename='/auth'>
      <Toaster position='top-right' richColors closeButton />
      <Routes>
        <Route path='/sign-in' element={<SignInPage />} />
        <Route path='/sign-up' element={<SignUpPage />} />
        <Route path='/verify-magic-link' element={<VerifyMagicLinkPage />} />
        <Route path='/verify-otp' element={<VerifyOTPPage />} />
        <Route path='/' element={<Navigate to='/sign-in' replace />} />
      </Routes>
    </Router>
  );
}

export default App;
