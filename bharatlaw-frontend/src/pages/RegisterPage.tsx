import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Scale } from 'lucide-react';
import OAuthLogin from '../components/OAuthLogin';
import { RegisterForm } from '../components/ui/RegisterForm';
import { BackgroundBeams } from '../components/ui/LegalBackgroundBeams';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setIsLoading(false);
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/auth/register`, {
        email,
        password,
      });
      setSuccess('Registration successful! You can now log in.');
      setTimeout(() => navigate('/login'), 2000); // Redirect to login after 2 seconds
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.detail || 'Registration failed.');
      } else {
        setError('An unexpected error occurred.');
      }
      console.error('Registration error:', err);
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
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-center">Join BharatLaw AI</h2>
            <p className="text-gray-300 text-center mt-2 text-xs sm:text-sm leading-relaxed max-w-xs sm:max-w-sm px-2">
              Create your professional account to access comprehensive Indian legal research and case law analysis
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

          <RegisterForm
            onSubmit={handleSubmit}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            error={error}
            success={success}
            isLoading={isLoading}
          />

          <p className="mt-4 text-center text-sm text-gray-400">
            Already have an account? {' '}
            <Link to="/login" className="font-medium text-yellow-400 hover:text-yellow-300">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
