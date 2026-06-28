import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/store';
import { useLocation, useNavigate } from 'react-router-dom';

const Settings: React.FC = () => {
  const { isAuthenticated, setAuth } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Checking auth...');

  useEffect(() => {
    // Check for auth callback token in URL
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    
    if (token) {
      try {
        // Decode token to get user info (basic JWT decode for frontend)
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        setAuth({ id: payload.userId, email: payload.email, name: payload.name || payload.email }, token);
        navigate('/dashboard', { replace: true });
      } catch (e) {
        console.error('Invalid token in URL', e);
        setStatus('Invalid authentication token.');
      }
    } else {
      setStatus(isAuthenticated ? 'Authenticated.' : 'Not authenticated.');
    }
  }, [location, setAuth, navigate, isAuthenticated]);

  return (
    <div className="max-w-2xl mx-auto glass p-8">
      <h2 className="text-2xl font-bold mb-6 text-neon-cyan">System Settings</h2>
      
      <div className="space-y-6">
        <div className="bg-background/50 p-4 rounded-xl border border-glass-darker">
          <h3 className="font-semibold mb-2">Authentication Status</h3>
          <p className="text-sm text-foreground-muted flex items-center">
            <span className={`inline-block w-2 h-2 rounded-full mr-2 ${isAuthenticated ? 'bg-green-500' : 'bg-red-500'}`}></span>
            {status}
          </p>
        </div>

        <div className="bg-background/50 p-4 rounded-xl border border-glass-darker">
          <h3 className="font-semibold mb-2">Connected Integrations</h3>
          <div className="space-y-3 mt-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-glass-darker border border-glass-default">
              <div className="flex items-center space-x-3">
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg" alt="Google" className="w-6 h-6" />
                <span>Google Workspace</span>
              </div>
              {isAuthenticated ? (
                <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded border border-green-500/50">Connected</span>
              ) : (
                <button 
                  onClick={() => window.location.href = 'http://localhost:3001/api/auth/google'}
                  className="text-xs px-3 py-1 rounded bg-white text-black font-semibold hover:bg-gray-200 transition-colors"
                >
                  Connect
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-background/50 p-4 rounded-xl border border-glass-darker">
           <h3 className="font-semibold mb-2">System Info</h3>
           <div className="text-sm text-foreground-muted space-y-2">
             <p><strong>Core:</strong> ReAct Agent Architecture</p>
             <p><strong>Model:</strong> Gemini 2.0 Flash</p>
             <p><strong>Vector DB:</strong> SQLite Virtual Tables (BM25)</p>
             <p><strong>Build:</strong> v1.0.0-alpha</p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
