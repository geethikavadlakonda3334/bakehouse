'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useCacaoStore } from '@/store/useStore';
import { AuthCard } from '@/components/auth/AuthCard';
import { UserDashboard } from '@/components/dashboard/UserDashboard';

export default function AccountPage() {
  const user = useCacaoStore((s) => s.user);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (user && pathname === '/login') {
      router.replace('/dashboard');
    }
  }, [user, pathname, router]);

  if (user) {
    return <UserDashboard />;
  }

  return (
    <div className="bg-[#FBF8F4] py-14 sm:py-20 px-4 sm:px-8 lg:px-12">
      <div className="max-w-5xl mx-auto">
        <AuthCard instanceId="page" />
      </div>
    </div>
  );
}
