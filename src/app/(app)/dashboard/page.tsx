
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      const role = localStorage.getItem('userRole');
      if (role === 'regulator') {
        router.replace('/regulator');
      } else if (role === 'school-admin') {
        router.replace('/school-admin');
      } else if (role === 'teacher') {
        router.replace('/teacher');
      } else {
        // If no role, or an unknown role, send back to login
        router.replace('/login');
      }
    }
  }, [router, isMounted]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Redirecting to your dashboard...</p>
      </div>
    </div>
  );
}
