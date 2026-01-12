'use client';

import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

interface SessionProviderWrapperProps {
  children: ReactNode;
}

export default function AuthProvider({
  children,
}: SessionProviderWrapperProps) {           
  return <SessionProvider>{children}</SessionProvider>;
}
