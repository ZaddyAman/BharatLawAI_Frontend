import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, MessageCircle, Settings, BarChart3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface ProfileHoverCardProps {
  isNavbarResized?: boolean;
}

export const ProfileHoverCard: React.FC<ProfileHoverCardProps> = ({ isNavbarResized = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Handle mouse enter/leave for hover behavior
  const handleMouseEnter = () => {
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    // Small delay to prevent flickering when moving between trigger and content
    setTimeout(() => {
      if (!contentRef.current?.matches(':hover') && !triggerRef.current?.matches(':hover')) {
        setIsOpen(false);
      }
    }, 100);
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        contentRef.current &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`flex items-center justify-center ${isNavbarResized ? 'w-8 h-8' : 'w-10 h-10'} bg-gray-800 rounded-full border border-gray-700 hover:bg-gray-700 overflow-hidden transition-all duration-300 hover:border-yellow-500/50 hover:shadow-lg hover:shadow-yellow-500/20`}
      >
        {(user as any).avatar_url ? (
          <img
            src={`${API_BASE_URL}${(user as any).avatar_url}`}
            alt="Profile"
            className="w-full h-full rounded-full object-cover"
            onError={(e) => {
              // Fallback to default icon if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent && !parent.querySelector('.fallback-icon')) {
                const fallbackIcon = document.createElement('div');
                fallbackIcon.className = 'fallback-icon';
                fallbackIcon.innerHTML = `<svg class="${isNavbarResized ? 'w-4 h-4' : 'w-5 h-5'} text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>`;
                parent.appendChild(fallbackIcon.firstChild as Node);
              }
            }}
          />
        ) : (
          <User className={`${isNavbarResized ? 'w-4 h-4' : 'w-5 h-5'} text-white`} />
        )}
      </button>

      {/* Hover Card Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={contentRef}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{
              duration: 0.2,
              ease: [0.16, 1, 0.3, 1], // Custom easing for smooth animation
            }}
            className="absolute right-0 mt-3 w-64 bg-gray-800/95 backdrop-blur-xl border border-gray-700/50 rounded-xl shadow-2xl shadow-black/50 overflow-hidden z-50"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-700/50 bg-gradient-to-r from-gray-800/50 to-gray-900/50">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center border border-gray-600">
                  {(user as any).avatar_url ? (
                    <img
                      src={`${API_BASE_URL}${(user as any).avatar_url}`}
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent && !parent.querySelector('.fallback-icon-small')) {
                          const fallbackIcon = document.createElement('div');
                          fallbackIcon.className = 'fallback-icon-small';
                          fallbackIcon.innerHTML = '<svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>';
                          parent.appendChild(fallbackIcon.firstChild as Node);
                        }
                      }}
                    />
                  ) : (
                    <User className="w-5 h-5 text-white" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">
                    {user.email.split('@')[0]}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-2">
              <Link
                to="/chat"
                className="flex items-center space-x-3 px-4 py-3 text-sm text-gray-300 hover:bg-yellow-500/10 hover:text-yellow-300 transition-all duration-200 group"
                onClick={() => setIsOpen(false)}
              >
                <MessageCircle className="w-4 h-4 text-gray-400 group-hover:text-yellow-400 transition-colors" />
                <span>Chat</span>
                <div className="ml-auto w-1 h-1 bg-yellow-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              <Link
                to="/profile"
                className="flex items-center space-x-3 px-4 py-3 text-sm text-gray-300 hover:bg-yellow-500/10 hover:text-yellow-300 transition-all duration-200 group"
                onClick={() => setIsOpen(false)}
              >
                <Settings className="w-4 h-4 text-gray-400 group-hover:text-yellow-400 transition-colors" />
                <span>My Profile</span>
                <div className="ml-auto w-1 h-1 bg-yellow-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              {isAdmin() && (
                <Link
                  to="/admin"
                  className="flex items-center space-x-3 px-4 py-3 text-sm text-gray-300 hover:bg-yellow-500/10 hover:text-yellow-300 transition-all duration-200 group"
                  onClick={() => setIsOpen(false)}
                >
                  <BarChart3 className="w-4 h-4 text-gray-400 group-hover:text-yellow-400 transition-colors" />
                  <span>Admin Dashboard</span>
                  <div className="ml-auto w-1 h-1 bg-yellow-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              )}

              <div className="border-t border-gray-700/50 my-2" />

              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 w-full text-left group"
              >
                <LogOut className="w-4 h-4 text-red-400 group-hover:text-red-300 transition-colors" />
                <span>Logout</span>
              </button>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 border-t border-gray-700/50 bg-gradient-to-r from-gray-800/30 to-gray-900/30">
              <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">
                <User className="w-3 h-3" />
                <span>Legal Professional Account</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};