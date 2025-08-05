'use client';

import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';

export function Body({ children }: { children: React.ReactNode }) {
  return (
    <body
      className={cn(
        'min-h-screen bg-background font-body antialiased'
      )}
    >
      {children}
      <Toaster />
    </body>
  );
}
