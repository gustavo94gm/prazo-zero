import { headers } from "next/headers";

export async function getAuthServiceSession() {
  try {
    const headersList = await headers();
    const cookieHeader = headersList.get('cookie') || '';
    
    // Use AUTH_SERVICE_URL for server-side calls (Docker internal network)
    const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
    
    const response = await fetch(`${authServiceUrl}/api/auth/get-session`, {
      method: 'GET',
      headers: {
        'Cookie': cookieHeader,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      console.log(`[AuthService] Response status: ${response.status}`);
      return null;
    }

    const session = await response.json();
    return session;
  } catch (error) {
    console.error('[AuthService] Error checking session:', error);
    return null;
  }
}
