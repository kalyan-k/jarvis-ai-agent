import React, { useEffect, useState } from 'react';
import { Calendar, Mail, FileText, Cloud, CloudRain, Sun, Wind, Droplets } from 'lucide-react';
import { useAuthStore } from '@/store';
import { apiFetch } from '@/lib/api';
import AgentChat from '@/components/AgentChat';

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

const Dashboard: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!isAuthenticated) {
        // Fetch public data like weather if not logged in
        try {
          const res = await fetch('http://localhost:3001/api/weather');
          const data = await res.json();
          if (data.success) {
            setDashboardData({ weather: data.data });
          }
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
        return;
      }

      try {
        const res = await apiFetch('/dashboard');
        if (res.success) {
          setDashboardData(res.data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [isAuthenticated]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
      {/* Left Column: Data Widgets */}
      <div className="lg:col-span-1 flex flex-col space-y-6 overflow-y-auto pr-2 custom-scrollbar">
        
        {/* Weather Widget */}
        <div className="glass p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 transform scale-150 group-hover:scale-110 transition-transform duration-700">
            {dashboardData?.weather?.condition?.includes('Rain') ? <CloudRain size={100} /> : <Sun size={100} />}
          </div>
          <h3 className="text-lg font-semibold mb-4 text-neon-blue flex items-center">
            <Cloud className="mr-2" /> Local Environment
          </h3>
          {loading ? (
            <div className="animate-pulse h-24 bg-glass-darker rounded-lg"></div>
          ) : dashboardData?.weather ? (
            <div className="relative z-10">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <div className="text-4xl font-bold text-white">{dashboardData.weather.temperature}°</div>
                  <div className="text-sm text-foreground-muted">Feels like {dashboardData.weather.feelsLike}°</div>
                </div>
                <div className="text-right">
                  <div className="text-xl">{dashboardData.weather.icon} {dashboardData.weather.condition}</div>
                  <div className="text-sm text-foreground-muted">H: {dashboardData.weather.high}° L: {dashboardData.weather.low}°</div>
                </div>
              </div>
              <div className="flex space-x-4 text-sm text-foreground-muted border-t border-glass-darker pt-3 mt-3">
                <div className="flex items-center"><Wind size={14} className="mr-1" /> {dashboardData.weather.windSpeed} mph</div>
                <div className="flex items-center"><Droplets size={14} className="mr-1" /> {dashboardData.weather.humidity}%</div>
              </div>
            </div>
          ) : (
             <div className="text-sm text-foreground-muted">Weather data unavailable.</div>
          )}
        </div>

        {/* Calendar Widget */}
        <div className="glass p-6">
          <h3 className="text-lg font-semibold mb-4 text-neon-cyan flex items-center">
            <Calendar className="mr-2" /> Today's Schedule
          </h3>
          {!isAuthenticated ? (
            <div className="text-sm text-foreground-muted text-center py-4">Sign in to view schedule</div>
          ) : loading ? (
             <div className="animate-pulse h-32 bg-glass-darker rounded-lg"></div>
          ) : dashboardData?.todaysMeetings?.length > 0 ? (
            <ul className="space-y-3">
              {dashboardData.todaysMeetings.map((meeting: any) => (
                <li key={meeting.id} className="text-sm bg-background/30 p-3 rounded-lg border border-glass-darker hover:border-neon-cyan/50 transition-colors">
                  <div className="font-semibold truncate">{meeting.summary}</div>
                  <div className="text-foreground-muted text-xs mt-1">
                    {new Date(meeting.start.dateTime || meeting.start.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(meeting.end.dateTime || meeting.end.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-sm text-foreground-muted">No meetings scheduled for today.</div>
          )}
        </div>

        {/* Gmail Widget */}
        <div className="glass p-6">
          <h3 className="text-lg font-semibold mb-4 text-neon-purple flex items-center">
            <Mail className="mr-2" /> Communications
          </h3>
          {!isAuthenticated ? (
            <div className="text-sm text-foreground-muted text-center py-4">Sign in to view emails</div>
          ) : loading ? (
             <div className="animate-pulse h-32 bg-glass-darker rounded-lg"></div>
          ) : dashboardData?.unreadEmails?.length > 0 ? (
            <ul className="space-y-3">
              {dashboardData.unreadEmails.map((email: any) => (
                <li key={email.id} className="text-sm bg-background/30 p-3 rounded-lg border border-glass-darker hover:border-neon-purple/50 transition-colors">
                  <div className="font-semibold truncate">{email.subject}</div>
                  <div className="text-foreground-muted text-xs truncate mt-1">{email.from}</div>
                </li>
              ))}
            </ul>
          ) : (
             <div className="text-sm text-foreground-muted">No unread priority emails.</div>
          )}
        </div>

      </div>

      {/* Right Column: AI Assistant Chat */}
      <div className="lg:col-span-2 h-full">
        <AgentChat />
      </div>
    </div>
  );
};

export default Dashboard;
