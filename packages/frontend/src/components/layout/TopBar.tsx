import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, LogOut, User } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useSidebarStore } from '@/store/sidebar';
import { useAuthStore } from '@/store';

const TopBar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { setMobileOpen } = useSidebarStore();
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate('/dashboard', { state: { search: searchQuery } });
    }
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="sticky top-0 z-20 glass border-b border-border px-4 lg:px-6 py-3"
    >
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="btn-ghost p-2 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search commands, emails, events..."
            className="input-field pl-9 py-2 text-sm w-full"
            aria-label="Quick search"
          />
          <kbd className="hidden sm:inline absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted bg-card px-1.5 py-0.5 rounded border border-border">
            ⌘K
          </kbd>
        </form>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            className="btn-ghost p-2.5 relative"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
          </button>

          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 ml-1">
              <div className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-xl bg-card border border-border">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt=""
                    className="w-7 h-7 rounded-full border border-border"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-secondary-muted flex items-center justify-center border border-secondary/30">
                    <User size={14} className="text-secondary" />
                  </div>
                )}
                <span className="text-sm font-medium max-w-[120px] truncate">{user.name}</span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="btn-ghost p-2.5"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <a href="/api/auth/google" className="btn-primary text-xs sm:text-sm whitespace-nowrap">
              Connect Google
            </a>
          )}
        </div>
      </div>
    </motion.header>
  );
};

export default TopBar;
