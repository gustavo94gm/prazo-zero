import { createAuthClient } from "better-auth/react";
import { magicLinkClient } from "better-auth/client/plugins";
import { emailOTPClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NODE_ENV === "production" 
    ? process.env.BETTER_AUTH_URL 
    : process.env.NEXT_PUBLIC_AUTH_SERVICE_URL || "http://localhost:3001", // Use the auth service
  plugins: [magicLinkClient(), emailOTPClient()],
});

// Export métodos específicos para facilitar o uso
export const { signIn, signUp, signOut, useSession } = authClient;
