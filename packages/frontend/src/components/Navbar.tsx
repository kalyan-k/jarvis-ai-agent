import React from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, Settings, User } from 'lucide-react';
import { useAuthStore } from '@/store';

const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 mb-8 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <div className="text-neon-cyan font-bold text-2xl tracking-widest neon-pulse">
          J.A.R.V.I.S.
        </div>
      </div>
      
      <div className="flex items-center space-x-6">
        <NavLink 
          to="/dashboard" 
          className={({ isActive }) => `flex items-center space-x-2 transition-colors ${isActive ? 'text-neon-cyan' : 'text-foreground-muted hover:text-foreground'}`}
        >
          <Activity size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink 
          to="/settings" 
          className={({ isActive }) => `flex items-center space-x-2 transition-colors ${isActive ? 'text-neon-cyan' : 'text-foreground-muted hover:text-foreground'}`}
        >
          <Settings size={20} />
          <span>Settings</span>
        </NavLink>
      </div>

      <div className="flex items-center space-x-4">
        {isAuthenticated && user ? (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-full bg-neon-purple/20 flex items-center justify-center border border-neon-purple/50">
                <User size={16} className="text-neon-purple" />
              </div>
              <span className="text-sm">{user.name}</span>
            </div>
            <button 
              onClick={logout}
              className="px-4 py-2 text-sm rounded-lg border border-glass-darker hover:bg-glass-default transition-colors"
            >
              Logout
            </button>
          </div>
        ) : (
          <button 
            onClick={() => window.location.href = 'http://localhost:3001/api/auth/google'}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-neon-blue/20 text-neon-blue border border-neon-blue/50 hover:bg-neon-blue/30 transition-colors shadow-neon"
          >
            Connect with Google
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
