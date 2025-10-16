'use client';

import { AuthProvider } from '../hooks/useAuth';

export function ClientProviders({ children }) {
  // All components that require client-side hooks go in here.
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}