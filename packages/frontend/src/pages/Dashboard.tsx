import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Mail,
  Cloud,
  CloudRain,
  Sun,
  Wind,
  Droplets,
  HardDrive,
  Zap,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import { useAuthStore } from '@/store';
import { apiFetch } from '@/lib/api';
import AgentChat from '@/components/AgentChat';
import GlassCard from '@/components/ui/GlassCard';
import Skeleton from '@/components/ui/Skeleton';

interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  high: number;
  low: number;
}

interface CalendarEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
}

interface GmailMessage {
  id: string;
  subject: string;
  from: string;
  snippet: string;
}

interface DriveFile {
  id: string;
  name: string;
  modifiedTime: string;
  mimeType: string;
}

interface DashboardData {
  weather?: WeatherData;
  todaysMeetings?: CalendarEvent[];
  unreadEmails?: GmailMessage[];
  recentDriveFiles?: DriveFile[];
}

const quickActions = [
  { label: 'Schedule Meeting', icon: Calendar, color: 'text-primary' },
  { label: 'Draft Email', icon: Mail, color: 'text-secondary' },
  { label: 'Search Drive', icon: HardDrive, color: 'text-accent' },
  { label: 'Ask JARVIS', icon: MessageSquare, color: 'text-warning' },
];

const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const Dashboard: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        if (isAuthenticated) {
          const res = await apiFetch('/dashboard');
          if (res.success) setData(res.data);
        } else {
          const res = await fetch('/api/weather');
          const json = await res.json();
          if (json.success) setData({ weather: json.data });
        }
      } catch (e) {
        console.error('Dashboard fetch failed', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [isAuthenticated]);

  const meetingCount = data?.todaysMeetings?.length ?? 0;
  const emailCount = data?.unreadEmails?.length ?? 0;
  const productivityScore = isAuthenticated
    ? Math.min(100, 60 + meetingCount * 5 + Math.min(emailCount, 5) * 4)
    : null;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 min-h-[calc(100vh-180px)]">
      {/* Widgets Column */}
      <div className="xl:col-span-1 flex flex-col gap-4 overflow-y-auto custom-scrollbar max-h-[calc(100vh-180px)] pr-1">
        {/* Productivity Score */}
        {isAuthenticated && (
          <GlassCard delay={0} accent="accent" title="Productivity Score" icon={<TrendingUp size={18} />}>
            {loading ? (
              <Skeleton className="h-16" />
            ) : (
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--border)" strokeWidth="3" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.5"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="3"
                      strokeDasharray={`${(productivityScore ?? 0) * 0.97} 100`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-accent">
                    {productivityScore}
                  </span>
                </div>
                <div className="text-sm text-muted">
                  <p>{meetingCount} meetings today</p>
                  <p>{emailCount} unread emails</p>
                </div>
              </div>
            )}
          </GlassCard>
        )}

        {/* Weather */}
        <GlassCard delay={0.05} accent="primary" title="Local Environment" icon={<Cloud size={18} />}>
          {loading ? (
            <Skeleton className="h-24" />
          ) : data?.weather ? (
            <div className="relative">
              <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
                {data.weather.condition.includes('Rain') ? (
                  <CloudRain size={80} />
                ) : (
                  <Sun size={80} />
                )}
              </div>
              <div className="flex justify-between items-end mb-3">
                <div>
                  <div className="text-4xl font-bold">{data.weather.temperature}°</div>
                  <div className="text-sm text-muted">Feels like {data.weather.feelsLike}°</div>
                </div>
                <div className="text-right">
                  <div className="text-lg">
                    {data.weather.icon} {data.weather.condition}
                  </div>
                  <div className="text-sm text-muted">
                    H: {data.weather.high}° L: {data.weather.low}°
                  </div>
                </div>
              </div>
              <div className="flex gap-4 text-sm text-muted border-t border-border pt-3">
                <span className="flex items-center gap-1">
                  <Wind size={14} /> {data.weather.windSpeed} mph
                </span>
                <span className="flex items-center gap-1">
                  <Droplets size={14} /> {data.weather.humidity}%
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted">Weather data unavailable.</p>
          )}
        </GlassCard>

        {/* Calendar */}
        <GlassCard delay={0.1} accent="primary" title="Today's Schedule" icon={<Calendar size={18} />}>
          {!isAuthenticated ? (
            <p className="text-sm text-muted text-center py-4">Sign in to view schedule</p>
          ) : loading ? (
            <Skeleton className="h-32" />
          ) : data?.todaysMeetings && data.todaysMeetings.length > 0 ? (
            <ul className="space-y-2">
              {data.todaysMeetings.map((m) => (
                <li
                  key={m.id}
                  className="text-sm p-3 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="font-medium truncate">{m.title}</div>
                  <div className="text-xs text-muted mt-1">
                    {formatTime(m.startTime)} – {formatTime(m.endTime)}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No meetings scheduled for today.</p>
          )}
        </GlassCard>

        {/* Gmail */}
        <GlassCard delay={0.15} accent="secondary" title="Communications" icon={<Mail size={18} />}>
          {!isAuthenticated ? (
            <p className="text-sm text-muted text-center py-4">Sign in to view emails</p>
          ) : loading ? (
            <Skeleton className="h-32" />
          ) : data?.unreadEmails && data.unreadEmails.length > 0 ? (
            <ul className="space-y-2">
              {data.unreadEmails.slice(0, 5).map((email) => (
                <li
                  key={email.id}
                  className="text-sm p-3 rounded-xl bg-card border border-border hover:border-secondary/30 transition-colors"
                >
                  <div className="font-medium truncate">{email.subject}</div>
                  <div className="text-xs text-muted truncate mt-1">{email.from}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No unread priority emails.</p>
          )}
        </GlassCard>

        {/* Drive */}
        {isAuthenticated && (
          <GlassCard delay={0.2} accent="accent" title="Drive Activity" icon={<HardDrive size={18} />}>
            {loading ? (
              <Skeleton className="h-24" />
            ) : data?.recentDriveFiles && data.recentDriveFiles.length > 0 ? (
              <ul className="space-y-2">
                {data.recentDriveFiles.map((file) => (
                  <li
                    key={file.id}
                    className="text-sm p-3 rounded-xl bg-card border border-border hover:border-accent/30 transition-colors"
                  >
                    <div className="font-medium truncate">{file.name}</div>
                    <div className="text-xs text-muted mt-1">
                      {new Date(file.modifiedTime).toLocaleDateString()}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No recent files.</p>
            )}
          </GlassCard>
        )}

        {/* Quick Actions */}
        <GlassCard delay={0.25} hover={false} title="Quick Actions" icon={<Zap size={18} />} accent="warning">
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map(({ label, icon: Icon, color }) => (
              <motion.button
                key={label}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 p-3 rounded-xl bg-card border border-border hover:border-border-hover text-sm transition-colors text-left"
              >
                <Icon size={16} className={color} />
                <span className="text-muted">{label}</span>
              </motion.button>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Chat Column */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="xl:col-span-2 min-h-[500px] xl:min-h-0"
      >
        <AgentChat />
      </motion.div>
    </div>
  );
};

export default Dashboard;
