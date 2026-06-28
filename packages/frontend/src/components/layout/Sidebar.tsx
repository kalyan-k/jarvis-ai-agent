import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-react';
import clsx from 'clsx';
import { useSidebarStore } from '@/store/sidebar';
import { useAuthStore } from '@/store';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const Sidebar: React.FC = () => {
  const { collapsed, mobileOpen, toggle, setMobileOpen } = useSidebarStore();
  const { isAuthenticated } = useAuthStore();

  const content = (
    <>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-primary-muted flex items-center justify-center border border-primary/30">
                <Sparkles size={16} className="text-primary" />
              </div>
              <div>
                <div className="font-bold text-sm tracking-widest neon-text">J.A.R.V.I.S.</div>
                <div className="text-[10px] text-muted uppercase tracking-wider">AI OS v1.0</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => (mobileOpen ? setMobileOpen(false) : toggle())}
          className="btn-ghost p-2 hidden lg:flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="btn-ghost p-2 lg:hidden"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1" aria-label="Main navigation">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-primary-muted text-primary border border-primary/20 shadow-neon'
                  : 'text-muted hover:text-foreground hover:bg-card-hover border border-transparent',
              )
            }
          >
            <Icon size={20} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div
          className={clsx(
            'flex items-center gap-2 px-3 py-2 rounded-xl text-xs',
            isAuthenticated ? 'bg-accent/10 text-accent' : 'bg-danger/10 text-danger',
          )}
        >
          <span
            className={clsx(
              'w-2 h-2 rounded-full shrink-0',
              isAuthenticated ? 'bg-accent animate-pulse' : 'bg-danger',
            )}
          />
          {!collapsed && (
            <span>{isAuthenticated ? 'Systems Online' : 'Offline Mode'}</span>
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside
        className={clsx(
          'hidden lg:flex flex-col glass border-r border-border h-screen sticky top-0 z-30 transition-all duration-300',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        {content}
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed left-0 top-0 bottom-0 w-64 flex flex-col glass z-50 lg:hidden"
          >
            {content}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
