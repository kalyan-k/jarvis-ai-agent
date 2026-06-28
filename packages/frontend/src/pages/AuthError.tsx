import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

const AuthError: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const message = searchParams.get('message') ?? 'An unknown authentication error occurred.';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
        className="glass p-10 flex flex-col items-center gap-6 max-w-md w-full text-center"
      >
        <div className="icon-box w-12 h-12 rounded-xl border-danger/20 bg-danger/5">
          <AlertCircle size={22} strokeWidth={1.75} className="text-danger" />
        </div>
        <div>
          <h2 className="text-base font-semibold tracking-tight mb-2">Authentication Failed</h2>
          <p className="text-[13px] text-muted leading-relaxed">{message}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard', { replace: true })}
          className="btn-primary px-6 py-2.5"
        >
          Return to JARVIS
        </button>
      </motion.div>
    </div>
  );
};

export default AuthError;
