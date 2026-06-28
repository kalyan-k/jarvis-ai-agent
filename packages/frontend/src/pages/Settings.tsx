import React from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  Cpu,
  Database,
  Globe,
  Bell,
  Brain,
  Trash2,
  Palette,
} from 'lucide-react';
import { useAuthStore } from '@/store';
import { useThemeStore, type Theme } from '@/store';
import ThemeToggle from '@/components/ui/ThemeToggle';
import GlassCard from '@/components/ui/GlassCard';

const themeOptions: { value: Theme; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

const Settings: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold neon-text mb-1">System Settings</h1>
        <p className="text-sm text-muted">Configure your JARVIS experience</p>
      </motion.div>

      {/* Appearance */}
      <GlassCard hover={false} title="Appearance" icon={<Palette size={18} />} accent="primary">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Theme</p>
            <p className="text-xs text-muted mt-0.5">Choose your preferred color scheme</p>
          </div>
          <ThemeToggle />
        </div>
        <div className="flex gap-2 mt-4">
          {themeOptions.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all duration-200 border ${
                theme === value
                  ? 'bg-primary-muted text-primary border-primary/30'
                  : 'bg-card text-muted border-border hover:border-border-hover'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </GlassCard>

      {/* Authentication */}
      <GlassCard hover={false} title="Google Account" icon={<Shield size={18} />} accent="accent">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
          <img
            src="https://www.gstatic.com/images/branding/product/2x/googleg_48dp.png"
            alt=""
            className="w-8 h-8"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">Google Workspace</p>
            {isAuthenticated && user ? (
              <p className="text-xs text-muted truncate">{user.email}</p>
            ) : (
              <p className="text-xs text-muted">Not connected</p>
            )}
          </div>
          {isAuthenticated ? (
            <span className="text-xs bg-accent/15 text-accent px-2.5 py-1 rounded-lg border border-accent/30">
              Connected
            </span>
          ) : (
            <a href="/api/auth/google" className="btn-primary text-xs">
              Connect
            </a>
          )}
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard hover={false} title="Notifications" icon={<Bell size={18} />} accent="warning">
        <div className="space-y-3">
          {['Email summaries', 'Meeting reminders', 'AI insights'].map((item) => (
            <label key={item} className="flex items-center justify-between p-3 rounded-xl bg-card border border-border cursor-pointer">
              <span className="text-sm">{item}</span>
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30"
                aria-label={`Enable ${item}`}
              />
            </label>
          ))}
        </div>
      </GlassCard>

      {/* Connected Services */}
      <GlassCard hover={false} title="Connected Services" icon={<Globe size={18} />} accent="secondary">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {['Gmail', 'Calendar', 'Drive', 'Sheets', 'Contacts', 'Gemini AI'].map((service) => (
            <div
              key={service}
              className="p-3 rounded-xl bg-card border border-border text-center text-sm"
            >
              <span className={isAuthenticated ? 'text-accent' : 'text-muted'}>
                {isAuthenticated ? '●' : '○'}
              </span>
              <p className="mt-1 text-muted">{service}</p>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Memory */}
      <GlassCard hover={false} title="Memory" icon={<Brain size={18} />} accent="secondary">
        <p className="text-sm text-muted">
          JARVIS remembers your preferences and context across conversations using persistent memory storage.
        </p>
      </GlassCard>

      {/* System Info */}
      <GlassCard hover={false} title="System Info" icon={<Cpu size={18} />}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted text-xs mb-1">Core</p>
            <p className="font-medium">ReAct Agent Architecture</p>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted text-xs mb-1">Model</p>
            <p className="font-medium">Gemini 2.5 Flash</p>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted text-xs mb-1 flex items-center gap-1">
              <Database size={12} /> Database
            </p>
            <p className="font-medium">SQLite + BM25 Memory</p>
          </div>
          <div className="p-3 rounded-xl bg-card border border-border">
            <p className="text-muted text-xs mb-1">Build</p>
            <p className="font-medium">v1.0.0</p>
          </div>
        </div>
      </GlassCard>

      {/* Danger Zone */}
      <GlassCard hover={false} className="border-danger/20">
        <h3 className="text-base font-semibold mb-4 flex items-center gap-2 text-danger">
          <Trash2 size={18} />
          Danger Zone
        </h3>
        <p className="text-sm text-muted mb-4">
          Permanently delete all conversations and memory data. This action cannot be undone.
        </p>
        <button
          type="button"
          disabled
          className="px-4 py-2 rounded-xl text-sm font-medium border border-danger/30 text-danger opacity-50 cursor-not-allowed"
        >
          Clear All Data
        </button>
      </GlassCard>
    </div>
  );
};

export default Settings;
