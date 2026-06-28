import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '@/pages/Dashboard';
import Settings from '@/pages/Settings';
import AuthCallback from '@/pages/AuthCallback';
import AuthError from '@/pages/AuthError';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-sans">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          {/* OAuth routes — no Navbar chrome needed but kept in layout */}
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/auth/error" element={<AuthError />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
};

export default App;
