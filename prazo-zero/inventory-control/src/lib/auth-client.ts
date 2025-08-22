import { createAuthClient } from '@prazo-zero/auth-sdk';

// Create better-auth client instance configured for Kong Gateway
export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_AUTH_SERVICE_URL, // http://localhost:8000/api/v1/auth
});

// Add debug to see what's being called
const originalGetMe = authClient.getMe.bind(authClient);
authClient.getMe = async () => {
  console.log('DEBUG: authClient.getMe() called with baseURL:', import.meta.env.VITE_AUTH_SERVICE_URL);
  
  // Test the direct fetch to see what happens
  try {
    const directFetch = await fetch('http://localhost:8000/api/v1/auth/get-session', {
      credentials: 'include'
    });
    const directResult = await directFetch.json();
    console.log('DEBUG: Direct fetch result:', directResult);
  } catch (error) {
    console.log('DEBUG: Direct fetch error:', error);
  }
  
  const result = await originalGetMe();
  console.log('DEBUG: authClient.getMe() result:', result);
  return result;
};