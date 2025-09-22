import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleOAuthCallback } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token');
      const error = searchParams.get('error');

      if (error) {
        console.error('OAuth error:', error);
        // Redirect to login with error
        navigate('/login?error=oauth_failed');
        return;
      }

      if (token) {
        try {
          // Handle OAuth callback with proper user data fetching
          await handleOAuthCallback(token);

          // Get the intended redirect destination
          const redirectTo = sessionStorage.getItem('oauth_redirect') || '/chat';
          sessionStorage.removeItem('oauth_redirect');

          // Navigate to the intended destination
          navigate(redirectTo, { replace: true });
        } catch (err) {
          console.error('Failed to process OAuth callback:', err);
          navigate('/login?error=auth_processing_failed');
        }
      } else {
        console.error('No token received in OAuth callback');
        navigate('/login?error=no_token');
      }
    };

    handleCallback();
  }, [searchParams, handleOAuthCallback, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-white mb-2">Completing Sign In</h2>
        <p className="text-gray-400">Please wait while we set up your account...</p>
      </div>
    </div>
  );
};

export default AuthCallbackPage;