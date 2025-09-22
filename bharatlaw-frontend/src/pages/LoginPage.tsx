import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Scale } from 'lucide-react'; // Import Scale icon
import { useAuth } from '../context/AuthContext';
import OAuthLogin from '../components/OAuthLogin';
import { LoginForm } from '../components/ui/LoginForm';
import { BackgroundBeams } from '../components/ui/LegalBackgroundBeams';

const API_BASE_URL = import.meta.env.VITE_API_URL ;

const LoginPage: React.FC = () => {
  console.log("LoginPage rendered");
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  // Handle OAuth errors from URL parameters
  useEffect(() => {
    const oauthError = searchParams.get('error');
    if (oauthError) {
      let errorMessage = 'Authentication failed. Please try again.';

      switch (oauthError) {
        case 'oauth_failed':
          errorMessage = 'OAuth authentication failed. Please try again.';
          break;
        case 'auth_processing_failed':
          errorMessage = 'Failed to process authentication. Please try again.';
          break;
        case 'no_token':
          errorMessage = 'No authentication token received. Please try again.';
          break;
        default:
          errorMessage = 'An unexpected error occurred. Please try again.';
      }

      setError(errorMessage);

      // Clean up the URL
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.delete('error');
      const newUrl = `${window.location.pathname}${newSearchParams.toString() ? '?' + newSearchParams.toString() : ''}`;
      window.history.replaceState({}, '', newUrl);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/token`,
        new URLSearchParams({
          username: email,
          password: password,
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      login(response.data.access_token);
      navigate('/chat');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.detail || 'Login failed.');
      } else {
        setError('An unexpected error occurred.');
      }
      console.error('Login error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-gray-900 to-black overflow-hidden">
      {/* Background Beams */}
      <BackgroundBeams className="absolute inset-0" />

      <div className="relative z-10 min-h-screen flex items-center justify-center text-white p-4 sm:p-6">
        <div className="w-full max-w-sm sm:max-w-md">
          <div className="flex flex-col items-center mb-4 sm:mb-6">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6">
              <div className="absolute inset-0 bg-white rounded-full animate-pulse shadow-2xl shadow-white/30" />
              <div className="relative w-full h-full bg-white rounded-full flex items-center justify-center border-4 border-gray-200 shadow-xl">
                <Scale className="w-8 h-8 sm:w-10 sm:h-10 text-black" />
              </div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-center">Welcome Back</h2>
            <p className="text-gray-300 text-center mt-2 text-xs sm:text-sm leading-relaxed max-w-xs sm:max-w-sm px-2">
              Access your BharatLaw AI account to continue exploring Indian legal precedents and case law
            </p>
          </div>

          {/* OAuth Login Section */}
          <div className="space-y-4 mb-6">
            <OAuthLogin />
            <div className="flex items-center justify-center space-x-4">
              <div className="flex-1 h-px bg-gray-600"></div>
              <span className="text-gray-400 text-sm">or</span>
              <div className="flex-1 h-px bg-gray-600"></div>
            </div>
          </div>

          <LoginForm
            onSubmit={handleSubmit}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            error={error}
            isLoading={isLoading}
          />

          <div className="mt-4 text-center">
            <Link to="/forgot-password" className="text-yellow-400 hover:text-yellow-300 text-sm">
              Forgot your password?
            </Link>
          </div>

          <p className="mt-4 text-center text-sm text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-medium text-yellow-400 hover:text-yellow-300">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
