import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import ParticleBackground from '@/components/effects/ParticleBackground';

interface AppShellProps {
  children: React.ReactNode;
}

const authRoutes = ['/auth/callback', '/auth/error'];

const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const location = useLocation();
  const isAuthRoute = authRoutes.some((r) => location.pathname.startsWith(r));

  if (isAuthRoute) {
    return (
      <div className="relative min-h-screen">
        <ParticleBackground />
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen">
      <ParticleBackground />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <TopBar />
        <AnimatePresence mode="wait">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="flex-1 p-4 lg:p-6 overflow-auto custom-scrollbar"
          >
            {children}
          </motion.main>
        </AnimatePresence>
        <footer className="px-6 py-4 text-center text-xs text-muted border-t border-border glass">
          <p>J.A.R.V.I.S. Artificial Intelligence System &copy; {new Date().getFullYear()}</p>
        </footer>
      </div>
    </div>
  );
};

export default AppShell;
