import React, { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Hexagon } from 'lucide-react';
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
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="glass p-10 flex flex-col items-center gap-6 max-w-sm w-full"
      >
        <div className="relative w-14 h-14">
          <div className="absolute inset-0 rounded-full border-2 border-border" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin-slow" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Hexagon size={20} strokeWidth={1.75} className="text-primary" />
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-base font-semibold tracking-tight mb-1.5">Authenticating</h2>
          <p className="text-[13px] text-muted leading-relaxed">
            Establishing a secure connection...
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthCallback;
