import React from 'react';
import clsx from 'clsx';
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
import PageHeader from '@/components/ui/PageHeader';

const themeOptions: { value: Theme; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
];

const Settings: React.FC = () => {
  const { isAuthenticated, user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="max-w-2xl mx-auto">
      <PageHeader title="Settings" subtitle="Preferences and integrations" />

      <div className="space-y-4">
        <GlassCard hover={false} title="Appearance" icon={<Palette size={14} strokeWidth={1.75} />}>
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <p className="text-[13px] font-medium text-foreground-secondary">Color theme</p>
              <p className="text-2xs text-muted mt-0.5">Applies across the entire interface</p>
            </div>
            <ThemeToggle />
          </div>
          <div className="flex gap-2 p-1 rounded-lg bg-bg-tertiary border border-border">
            {themeOptions.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={`flex-1 py-2 px-3 rounded-md text-[13px] font-medium transition-all duration-200 ease-out ${
                  theme === value
                    ? 'bg-card text-foreground shadow-xs border border-border'
                    : 'text-muted hover:text-foreground-secondary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard hover={false} title="Google Account" icon={<Shield size={14} strokeWidth={1.75} />}>
          <div className="flex items-center gap-3 p-3.5 rounded-lg bg-bg-tertiary border border-border">
            <img
              src="https://www.gstatic.com/images/branding/product/2x/googleg_48dp.png"
              alt=""
              className="w-7 h-7"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-foreground-secondary">Google Workspace</p>
              {isAuthenticated && user ? (
                <p className="text-2xs text-muted truncate mt-0.5">{user.email}</p>
              ) : (
                <p className="text-2xs text-muted mt-0.5">Not connected</p>
              )}
            </div>
            {isAuthenticated ? (
              <span className="badge badge-success">Connected</span>
            ) : (
              <a href="/api/auth/google" className="btn-primary text-[13px] px-3 py-1.5">
                Connect
              </a>
            )}
          </div>
        </GlassCard>

        <GlassCard hover={false} title="Notifications" icon={<Bell size={14} strokeWidth={1.75} />}>
          <div className="space-y-2">
            {['Email summaries', 'Meeting reminders', 'AI insights'].map((item) => (
              <label
                key={item}
                className="flex items-center justify-between p-3.5 rounded-lg bg-bg-tertiary border border-border cursor-pointer hover:border-border-hover transition-colors duration-200"
              >
                <span className="text-[13px] text-foreground-secondary">{item}</span>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary/20 focus:ring-offset-0"
                  aria-label={`Enable ${item}`}
                />
              </label>
            ))}
          </div>
        </GlassCard>

        <GlassCard hover={false} title="Connected Services" icon={<Globe size={14} strokeWidth={1.75} />}>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['Gmail', 'Calendar', 'Drive', 'Sheets', 'Contacts', 'Gemini AI'].map((service) => (
              <div
                key={service}
                className="p-3 rounded-lg bg-bg-tertiary border border-border text-center"
              >
                <span
                  className={clsx(
                    'status-dot inline-block',
                    isAuthenticated ? 'status-dot-online' : 'status-dot-offline',
                  )}
                />
                <p className="mt-2 text-[13px] text-muted">{service}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard hover={false} title="Memory" icon={<Brain size={14} strokeWidth={1.75} />}>
          <p className="text-[13px] text-muted leading-relaxed">
            JARVIS remembers your preferences and context across conversations using persistent
            memory storage.
          </p>
        </GlassCard>

        <GlassCard hover={false} title="System" icon={<Cpu size={14} strokeWidth={1.75} />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { label: 'Core', value: 'ReAct Agent' },
              { label: 'Model', value: 'Gemini 2.5 Flash' },
              { label: 'Database', value: 'SQLite + BM25', icon: Database },
              { label: 'Version', value: 'v1.0.0' },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="p-3.5 rounded-lg bg-bg-tertiary border border-border">
                <p className="text-2xs text-muted mb-1 flex items-center gap-1">
                  {Icon && <Icon size={11} strokeWidth={1.75} />}
                  {label}
                </p>
                <p className="text-[13px] font-medium text-foreground-secondary">{value}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard hover={false} className="!border-danger/15">
          <h3 className="text-[13px] font-semibold mb-3 flex items-center gap-2 text-danger">
            <Trash2 size={14} strokeWidth={1.75} />
            Danger Zone
          </h3>
          <p className="text-[13px] text-muted mb-4 leading-relaxed">
            Permanently delete all conversations and memory data. This cannot be undone.
          </p>
          <button
            type="button"
            disabled
            className="px-4 py-2 rounded-lg text-[13px] font-medium border border-danger/20 text-danger opacity-40 cursor-not-allowed"
          >
            Clear All Data
          </button>
        </GlassCard>
      </div>
    </div>
  );
};

export default Settings;
