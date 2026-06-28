import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, LogOut, User } from 'lucide-react';
import ThemeToggle from '@/components/ui/ThemeToggle';
import { useSidebarStore } from '@/store/sidebar';
import { useAuthStore } from '@/store';

const TopBar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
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
    <header className="sticky top-0 z-20 surface border-b border-border h-14 shrink-0">
      <div className="h-full flex items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="btn-ghost p-2 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} strokeWidth={1.75} />
        </button>

        <form onSubmit={handleSearch} className="flex-1 max-w-md relative">
          <Search
            size={15}
            strokeWidth={1.75}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-subtle pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search..."
            className="input-field pl-9 py-2 text-[13px] w-full"
            aria-label="Quick search"
          />
          {!searchFocused && (
            <kbd className="hidden sm:inline kbd absolute right-2.5 top-1/2 -translate-y-1/2">
              ⌘K
            </kbd>
          )}
        </form>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button type="button" className="btn-ghost p-2 relative" aria-label="Notifications">
            <Bell size={17} strokeWidth={1.75} />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-primary rounded-full" />
          </button>

          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-1 ml-1 pl-1 border-l border-border">
              <div className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-lg">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt=""
                    className="w-7 h-7 rounded-full ring-1 ring-border"
                  />
                ) : (
                  <div className="icon-box icon-box-sm">
                    <User size={13} strokeWidth={1.75} />
                  </div>
                )}
                <span className="text-[13px] font-medium max-w-[100px] truncate text-foreground-secondary">
                  {user.name.split(' ')[0]}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="btn-ghost p-2"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut size={17} strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <a href="/api/auth/google" className="btn-primary text-[13px] ml-1 whitespace-nowrap">
              Connect
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopBar;
