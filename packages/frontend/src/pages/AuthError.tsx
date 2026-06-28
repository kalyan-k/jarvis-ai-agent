import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

const AuthError: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const message = searchParams.get('message') ?? 'An unknown authentication error occurred.';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass p-10 flex flex-col items-center gap-6 max-w-md w-full mx-4 text-center"
      >
        <div className="w-16 h-16 rounded-full bg-danger/15 flex items-center justify-center border border-danger/30">
          <AlertTriangle className="text-danger" size={32} />
        </div>
        <div>
          <h2 className="text-xl font-bold mb-2">Authentication Failed</h2>
          <p className="text-muted text-sm leading-relaxed">{message}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/dashboard', { replace: true })}
          className="btn-primary px-6 py-2.5"
        >
          Back to JARVIS
        </button>
      </motion.div>
    </div>
  );
};

export default AuthError;
