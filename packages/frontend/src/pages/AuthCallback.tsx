import React, { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store';

const BACKEND_URL = 'http://localhost:3001';

const AuthCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const token = searchParams.get('token');
    const refreshToken = searchParams.get('refresh');
    const userId = searchParams.get('userId');

    if (!token || !userId) {
      navigate('/auth/error?message=Missing+authentication+tokens', { replace: true });
      return;
    }

    // Store refresh token
    if (refreshToken) {
      localStorage.setItem('jarvis_refresh_token', refreshToken);
    }

    // Fetch user profile from the backend using the token
    fetch(`${BACKEND_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch user profile');
        return res.json();
      })
      .then((data) => {
        if (data.success && data.data) {
          setAuth(data.data, token);
          navigate('/dashboard', { replace: true });
        } else {
          throw new Error(data.error ?? 'Could not load user profile');
        }
      })
      .catch((err) => {
        console.error('Auth callback error:', err);
        navigate(`/auth/error?message=${encodeURIComponent(err.message)}`, { replace: true });
      });
  }, [searchParams, navigate, setAuth]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <div className="glass p-10 flex flex-col items-center gap-6 max-w-sm w-full mx-4">
        {/* Animated JARVIS spinner */}
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-neon-cyan/20 animate-ping" />
          <div className="absolute inset-0 rounded-full border-4 border-t-neon-cyan border-r-neon-blue border-b-neon-purple border-l-transparent animate-spin" />
          <div className="absolute inset-3 rounded-full bg-neon-cyan/10 flex items-center justify-center">
            <span className="text-neon-cyan text-xs font-bold tracking-widest">J</span>
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-white mb-2">Authenticating</h2>
          <p className="text-foreground-muted text-sm">Establishing secure connection with JARVIS...</p>
        </div>
      </div>
    </div>
  );
};

export default AuthCallback;
