import type { FastifyInstance } from 'fastify';
import { calendarService } from '../services/google/calendar.service.js';
import { gmailService } from '../services/google/gmail.service.js';
import { driveService } from '../services/google/drive.service.js';
import { userRepository } from '../repositories/user.repository.js';
import { env } from '../config/env.js';
import type { DashboardData, WeatherData } from '../types/index.js';

async function fetchWeather(): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${env.DEFAULT_LATITUDE}&longitude=${env.DEFAULT_LONGITUDE}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FNew_York`;
  const res = await fetch(url);
  const data = await res.json() as {
    current: { temperature_2m: number; relative_humidity_2m: number; apparent_temperature: number; weather_code: number; wind_speed_10m: number };
    daily: { temperature_2m_max: number[]; temperature_2m_min: number[] };
  };
  const code = data.current.weather_code;
  let condition = 'Clear';
  let icon = '☀️';
  if (code <= 0) { condition = 'Clear sky'; icon = '☀️'; }
  else if (code <= 3) { condition = 'Partly cloudy'; icon = '⛅'; }
  else if (code <= 49) { condition = 'Foggy'; icon = '🌫️'; }
  else if (code <= 59) { condition = 'Drizzle'; icon = '🌦️'; }
  else if (code <= 69) { condition = 'Rain'; icon = '🌧️'; }
  else if (code <= 79) { condition = 'Snow'; icon = '🌨️'; }
  else if (code <= 84) { condition = 'Rain showers'; icon = '🌧️'; }
  else if (code <= 99) { condition = 'Thunderstorm'; icon = '⛈️'; }

  return {
    city: env.DEFAULT_CITY,
    temperature: Math.round(data.current.temperature_2m),
    feelsLike: Math.round(data.current.apparent_temperature),
    condition,
    humidity: data.current.relative_humidity_2m,
    windSpeed: Math.round(data.current.wind_speed_10m),
    icon,
    high: Math.round(data.daily.temperature_2m_max[0]),
    low: Math.round(data.daily.temperature_2m_min[0]),
  };
}

export async function dashboardRoutes(fastify: FastifyInstance) {
  // GET /api/dashboard — aggregated dashboard data
  fastify.get('/api/dashboard', { preHandler: [fastify.authenticate] }, async (request, reply) => {
    const { userId } = request.user as { userId: string };
    const user = userRepository.findById(userId);
    if (!user) return reply.status(404).send({ success: false, error: 'User not found' });

    // Fetch in parallel
    const [todaysMeetings, unreadEmails, recentDriveFiles, weather] = await Promise.allSettled([
      calendarService.listTodaysEvents(userId),
      gmailService.getUnreadEmails(userId, 10),
      driveService.getRecentFiles(userId, 5),
      fetchWeather(),
    ]);

    const dashboard: DashboardData = {
      user,
      todaysMeetings: todaysMeetings.status === 'fulfilled' ? todaysMeetings.value : [],
      unreadEmails: unreadEmails.status === 'fulfilled' ? unreadEmails.value : [],
      priorityEmails: [],
      recentDriveFiles: recentDriveFiles.status === 'fulfilled' ? recentDriveFiles.value : [],
      weather: weather.status === 'fulfilled' ? weather.value : undefined,
    };

    return { success: true, data: dashboard };
  });

  // GET /api/weather — standalone weather
  fastify.get('/api/weather', async () => {
    const data = await fetchWeather();
    return { success: true, data };
  });
}
