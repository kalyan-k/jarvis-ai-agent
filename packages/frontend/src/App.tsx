import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import Skeleton from '@/components/ui/Skeleton';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Settings = lazy(() => import('@/pages/Settings'));
const AuthCallback = lazy(() => import('@/pages/AuthCallback'));
const AuthError = lazy(() => import('@/pages/AuthError'));

const PageLoader: React.FC = () => (
  <div className="animate-fade-up space-y-6 max-w-4xl">
    <div className="space-y-2">
      <Skeleton className="h-7 w-40 rounded-md" />
      <Skeleton className="h-4 w-64 rounded-md" />
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      <div className="xl:col-span-4 space-y-4">
        <Skeleton variant="card" />
        <Skeleton variant="card" />
        <Skeleton variant="card" />
      </div>
      <div className="xl:col-span-8">
        <Skeleton className="h-[520px] rounded-xl" />
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  return (
    <AppShell>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/auth/error" element={<AuthError />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
};

export default App;
