import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../utils/api';
import { Scale, ArrowLeft } from 'lucide-react';

const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await forgotPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>
        </div>
        <div className="glass-effect p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-700/50 relative z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="relative">
              <Scale className="w-20 h-20 text-green-400 mb-4 animate-pulse" />
              <div className="absolute inset-0 bg-green-400/20 blur-xl rounded-full animate-pulse"></div>
            </div>
            <h2 className="text-3xl font-bold font-serif bg-gradient-to-r from-green-400 to-green-300 bg-clip-text text-transparent">Check Your Email</h2>
            <p className="text-gray-400 text-center mt-3 text-sm leading-relaxed">
              We've sent a password reset link to your email address.
            </p>
          </div>

          <div className="space-y-4">
            <p className="text-gray-300 text-sm text-center">
              Didn't receive the email? Check your spam folder or try again.
            </p>

            <div className="flex flex-col space-y-3">
              <button
                onClick={() => setSuccess(false)}
                className="w-full flex justify-center py-3 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                Try Again
              </button>

              <Link
                to="/login"
                className="w-full flex justify-center py-3 px-6 bg-transparent border border-gray-600 text-gray-300 hover:text-white hover:border-gray-400 rounded-lg transition-all duration-300 hover:scale-105"
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse"></div>
      </div>
      <div className="glass-effect p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-700/50 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <Scale className="w-20 h-20 text-white mb-4 animate-pulse" />
            <div className="absolute inset-0 bg-white/20 blur-xl rounded-full animate-pulse"></div>
          </div>
          <h2 className="text-3xl font-bold font-serif bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Forgot Password</h2>
          <p className="text-gray-400 text-center mt-3 text-sm leading-relaxed">
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white placeholder-gray-400"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-red-400 text-sm text-center">{error}</p>
            </div>
          )}

          <button
            type="submit"
            className="w-full flex justify-center py-3 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Sending...</span>
              </div>
            ) : (
              'Send Reset Link'
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link
            to="/login"
            className="inline-flex items-center text-gray-400 hover:text-white transition-colors duration-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;