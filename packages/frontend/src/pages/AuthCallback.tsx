import React, { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store';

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

    if (!token) {
      navigate('/auth/error?message=Missing+authentication+tokens', { replace: true });
      return;
    }

    if (refreshToken) {
      localStorage.setItem('jarvis_refresh_token', refreshToken);
    }

    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch user profile');
        return res.json();
      })
      .then((data) => {
        if (data.success && data.data) {
          setAuth(
            {
              id: data.data.id,
              email: data.data.email,
              name: data.data.name,
              picture: data.data.picture,
            },
            token,
          );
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
    <div className="flex flex-col items-center justify-center min-h-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass p-10 flex flex-col items-center gap-6 max-w-sm w-full mx-4"
      >
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping" />
          <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-secondary border-b-accent border-l-transparent animate-spin" />
          <div className="absolute inset-3 rounded-full bg-primary-muted flex items-center justify-center">
            <span className="text-primary text-xs font-bold tracking-widest">J</span>
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Authenticating</h2>
          <p className="text-muted text-sm">Establishing secure connection with JARVIS...</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthCallback;
