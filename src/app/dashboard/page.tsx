'use client';

import React from 'react';
import { useCacaoStore } from '@/store/useStore';
import { AuthCard } from '@/components/auth/AuthCard';
import { UserDashboard } from '@/components/dashboard/UserDashboard';

export default function DashboardPage() {
  const user = useCacaoStore((s) => s.user);

  if (!user) {
    return (
      <div className="bg-[#FBF8F4] py-14 sm:py-20 px-4 sm:px-8 lg:px-12">
        <div className="max-w-5xl mx-auto">
          <AuthCard
            instanceId="dashboard-gate"
            noticeText="Please sign in to open your Bakehouse dashboard."
          />
        </div>
      </div>
    );
  }

  return <UserDashboard />;
}
