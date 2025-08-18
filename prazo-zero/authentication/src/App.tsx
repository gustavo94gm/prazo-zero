import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import VerifyMagicLinkPage from './pages/VerifyMagicLinkPage';
import VerifyOTPPage from './pages/VerifyOTPPage';
import { Toaster } from 'sonner';

function App() {
  return (
    <Router>
      <Toaster 
        position="top-right" 
        richColors 
        closeButton
      />
      <Routes>
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/verify-magic-link" element={<VerifyMagicLinkPage />} />
        <Route path="/verify-otp" element={<VerifyOTPPage />} />
        <Route path="/" element={<Navigate to="/sign-in" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
