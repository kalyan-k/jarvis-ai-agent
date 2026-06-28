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
  CalendarX,
  Inbox,
  FolderOpen,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '@/store';
import { apiFetch } from '@/lib/api';
import AgentChat from '@/components/AgentChat';
import GlassCard from '@/components/ui/GlassCard';
import Skeleton from '@/components/ui/Skeleton';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';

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
  { label: 'Schedule Meeting', icon: Calendar },
  { label: 'Draft Email', icon: Mail },
  { label: 'Search Drive', icon: HardDrive },
  { label: 'Ask JARVIS', icon: MessageSquare },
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
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={
          isAuthenticated
            ? 'Your day at a glance'
            : 'Connect Google to unlock your full workspace'
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 min-h-[calc(100vh-220px)]">
        {/* Widgets */}
        <div className="xl:col-span-4 flex flex-col gap-4 overflow-y-auto custom-scrollbar max-h-[calc(100vh-220px)] pr-0.5">
          {isAuthenticated && (
            <GlassCard delay={0} title="Productivity" icon={<TrendingUp size={14} strokeWidth={1.75} />}>
              {loading ? (
                <Skeleton variant="card" />
              ) : (
                <div className="flex items-center gap-5">
                  <div className="relative w-[72px] h-[72px] shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="var(--border)"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="18"
                        cy="18"
                        r="15"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="2.5"
                        strokeDasharray={`${(productivityScore ?? 0) * 0.94} 100`}
                        strokeLinecap="round"
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xl font-semibold tracking-tight text-foreground">
                      {productivityScore}
                    </span>
                  </div>
                  <div className="space-y-1 text-[13px]">
                    <p className="text-muted">
                      <span className="text-foreground font-medium">{meetingCount}</span> meetings
                    </p>
                    <p className="text-muted">
                      <span className="text-foreground font-medium">{emailCount}</span> unread
                    </p>
                  </div>
                </div>
              )}
            </GlassCard>
          )}

          <GlassCard delay={0.04} title="Weather" icon={<Cloud size={14} strokeWidth={1.75} />}>
            {loading ? (
              <Skeleton className="h-24 rounded-lg" />
            ) : data?.weather ? (
              <div>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <div className="text-4xl font-semibold tracking-tight leading-none">
                      {data.weather.temperature}°
                    </div>
                    <p className="text-[13px] text-muted mt-1.5">
                      Feels like {data.weather.feelsLike}°
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-medium text-foreground-secondary">
                      {data.weather.icon} {data.weather.condition}
                    </p>
                    <p className="text-2xs text-muted mt-1">
                      H {data.weather.high}° · L {data.weather.low}°
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 mt-4 pt-4 border-t border-border text-[13px] text-muted">
                  <span className="flex items-center gap-1.5">
                    <Wind size={13} strokeWidth={1.75} /> {data.weather.windSpeed} mph
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Droplets size={13} strokeWidth={1.75} /> {data.weather.humidity}%
                  </span>
                </div>
              </div>
            ) : (
              <EmptyState icon={CloudRain} title="Weather unavailable" />
            )}
          </GlassCard>

          <GlassCard delay={0.08} title="Schedule" icon={<Calendar size={14} strokeWidth={1.75} />}>
            {!isAuthenticated ? (
              <EmptyState
                icon={Lock}
                title="Sign in required"
                description="Connect Google to view your calendar"
              />
            ) : loading ? (
              <Skeleton variant="widget" />
            ) : data?.todaysMeetings && data.todaysMeetings.length > 0 ? (
              <ul className="space-y-2">
                {data.todaysMeetings.map((m) => (
                  <li key={m.id} className="widget-row">
                    <span className="font-medium text-foreground-secondary truncate">{m.title}</span>
                    <span className="text-2xs text-muted">
                      {formatTime(m.startTime)} – {formatTime(m.endTime)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={CalendarX} title="No meetings today" description="Your calendar is clear" />
            )}
          </GlassCard>

          <GlassCard delay={0.12} title="Inbox" icon={<Mail size={14} strokeWidth={1.75} />}>
            {!isAuthenticated ? (
              <EmptyState
                icon={Lock}
                title="Sign in required"
                description="Connect Google to view emails"
              />
            ) : loading ? (
              <Skeleton variant="widget" />
            ) : data?.unreadEmails && data.unreadEmails.length > 0 ? (
              <ul className="space-y-2">
                {data.unreadEmails.slice(0, 5).map((email) => (
                  <li key={email.id} className="widget-row">
                    <span className="font-medium text-foreground-secondary truncate">{email.subject}</span>
                    <span className="text-2xs text-muted truncate">{email.from}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Inbox} title="Inbox zero" description="No unread priority emails" />
            )}
          </GlassCard>

          {isAuthenticated && (
            <GlassCard delay={0.16} title="Drive" icon={<HardDrive size={14} strokeWidth={1.75} />}>
              {loading ? (
                <Skeleton variant="widget" />
              ) : data?.recentDriveFiles && data.recentDriveFiles.length > 0 ? (
                <ul className="space-y-2">
                  {data.recentDriveFiles.map((file) => (
                    <li key={file.id} className="widget-row">
                      <span className="font-medium text-foreground-secondary truncate">{file.name}</span>
                      <span className="text-2xs text-muted">
                        {new Date(file.modifiedTime).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState icon={FolderOpen} title="No recent files" />
              )}
            </GlassCard>
          )}

          <GlassCard
            delay={0.2}
            hover={false}
            title="Quick Actions"
            icon={<Zap size={14} strokeWidth={1.75} />}
          >
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  className="flex items-center gap-2.5 p-3 rounded-lg bg-bg-tertiary border border-border hover:border-border-hover hover:bg-card-hover text-left transition-all duration-200 ease-out active:scale-[0.98]"
                >
                  <Icon size={15} strokeWidth={1.75} className="text-muted shrink-0" />
                  <span className="text-[13px] text-muted">{label}</span>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Chat */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: [0.4, 0, 0.2, 1] }}
          className="xl:col-span-8 min-h-[520px] xl:min-h-0 flex flex-col"
        >
          <AgentChat />
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
