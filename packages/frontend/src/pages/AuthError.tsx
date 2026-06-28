import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

const AuthError: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const message = searchParams.get('message') ?? 'An unknown authentication error occurred.';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <div className="glass p-10 flex flex-col items-center gap-6 max-w-md w-full mx-4 text-center">
        <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/40">
          <AlertTriangle className="text-red-400" size={32} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white mb-2">Authentication Failed</h2>
          <p className="text-foreground-muted text-sm leading-relaxed">{message}</p>
        </div>
        <button
          onClick={() => navigate('/', { replace: true })}
          className="neon-button px-6 py-2 rounded-lg text-sm font-semibold"
        >
          Back to JARVIS
        </button>
      </div>
    </div>
  );
};

export default AuthError;
