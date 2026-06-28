import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Settings, PanelLeftClose, PanelLeft, X, Hexagon } from 'lucide-react';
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
      <div className="flex items-center justify-between h-14 px-4 border-b border-border shrink-0">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2.5 min-w-0"
            >
              <div className="icon-box">
                <Hexagon size={15} className="text-primary" strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="brand-text truncate">JARVIS</div>
                <div className="section-label mt-0.5">Personal AI</div>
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
          {collapsed ? <PanelLeft size={17} /> : <PanelLeftClose size={17} />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="btn-ghost p-2 lg:hidden"
          aria-label="Close menu"
        >
          <X size={17} />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-0.5" aria-label="Main navigation">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              clsx('nav-item', isActive && 'nav-item-active', collapsed && 'justify-center px-2')
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={17} strokeWidth={1.75} className="shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-border shrink-0">
        <div
          className={clsx(
            'flex items-center gap-2 px-3 py-2 rounded-lg',
            collapsed && 'justify-center px-2',
          )}
        >
          <span
            className={clsx(
              'status-dot',
              isAuthenticated ? 'status-dot-online' : 'status-dot-offline',
            )}
          />
          {!collapsed && (
            <span className="text-2xs font-medium text-muted">
              {isAuthenticated ? 'Online' : 'Offline'}
            </span>
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside
        className={clsx(
          'hidden lg:flex flex-col surface border-r border-border h-screen sticky top-0 z-30 transition-[width] duration-300 ease-premium',
          collapsed ? 'w-[68px]' : 'w-[240px]',
        )}
      >
        {content}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            exit={{ x: -260 }}
            transition={{ type: 'spring', damping: 30, stiffness: 350 }}
            className="fixed left-0 top-0 bottom-0 w-[240px] flex flex-col surface z-50 lg:hidden shadow-lg"
          >
            {content}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
