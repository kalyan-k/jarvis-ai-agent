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
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 overflow-auto custom-scrollbar"
          >
            <div className="max-w-[1600px] mx-auto w-full">{children}</div>
          </motion.main>
        </AnimatePresence>
        <footer className="px-6 py-3.5 text-center border-t border-border surface">
          <p className="text-2xs text-muted-subtle tracking-wide">
            J.A.R.V.I.S. &copy; {new Date().getFullYear()}
          </p>
        </footer>
      </div>
    </div>
  );
};

export default AppShell;
