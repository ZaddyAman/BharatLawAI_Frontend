import React, { useEffect, useState, useRef, useCallback } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Scale, BookOpen, Info, Menu, X, Gavel, Users, User, LogOut, History, FileText, MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { motion, useScroll, useMotionValueEvent } from 'framer-motion'
import { HoverBorderGradient } from '../components/ui/HoverBorderGradient'
import { ProfileHoverCard } from '../components/ui/ProfileHoverCard'

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [scrollY, setScrollY] = useState(0)
  const [isNavbarVisible, setIsNavbarVisible] = useState(false)
  const [isHoveringTop, setIsHoveringTop] = useState(false)
  const [isNavbarResized, setIsNavbarResized] = useState(false)
  const { user, logout, isLoading: authLoading, isAdmin } = useAuth()
  const navbarTimeoutRef = useRef<number | null>(null)
  const hoverDebounceRef = useRef<number | null>(null)
  const navbarRef = useRef<HTMLDivElement>(null)
  const { scrollY: motionScrollY } = useScroll({
    target: navbarRef,
    offset: ["start start", "end start"],
  })
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

  const handleScroll = useCallback(() => {
    // Debounce scroll updates for smoother performance
    const scrollValue = window.scrollY
    requestAnimationFrame(() => {
      setScrollY(scrollValue)
    })
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // Resizable navbar scroll detection with improved physics
  useMotionValueEvent(motionScrollY, "change", (latest) => {
    // Lower threshold for more responsive triggering (50px instead of 100px)
    // Add hysteresis to prevent flickering
    if (latest > 60 && !isNavbarResized) {
      setIsNavbarResized(true)
    } else if (latest < 40 && isNavbarResized) {
      setIsNavbarResized(false)
    }
  })


  // Smooth hover detection for navbar on chat pages
  useEffect(() => {
    if (!isChatPage()) return

    const handleMouseMove = (e: MouseEvent) => {
      // Debounce hover detection to prevent rapid state changes
      if (hoverDebounceRef.current) {
        clearTimeout(hoverDebounceRef.current)
      }

      hoverDebounceRef.current = window.setTimeout(() => {
        const isNearTop = e.clientY <= 150 // Larger hover zone for better UX
        const navbarElement = document.querySelector('header')
        const isHoveringNavbar = navbarElement && navbarElement.contains(e.target as Node)

        if (isNearTop || isHoveringNavbar) {
          if (!isNavbarVisible) {
            setIsNavbarVisible(true)
          }
          if (navbarTimeoutRef.current) {
            clearTimeout(navbarTimeoutRef.current)
          }
        } else if (isNavbarVisible) {
          navbarTimeoutRef.current = window.setTimeout(() => {
            setIsNavbarVisible(false)
          }, 1000) // Slightly longer delay before hiding
        }
      }, 10) // More responsive debouncing
    }

    document.addEventListener('mousemove', handleMouseMove)

    return () => {
      document.removeEventListener('mousemove', handleMouseMove)
      if (navbarTimeoutRef.current) {
        clearTimeout(navbarTimeoutRef.current)
      }
      if (hoverDebounceRef.current) {
        clearTimeout(hoverDebounceRef.current)
      }
    }
  }, [isNavbarVisible])

  const isChatPage = () => {
    return location.pathname === '/chat' || location.pathname.startsWith('/chat/')
  }

  const primaryNavigation = [
    { name: 'Chat', href: '/chat', icon: Scale },
    { name: 'Legal Library', href: '/library', icon: BookOpen },
    { name: 'Guides', href: '/guides', icon: FileText },
    { name: 'About', href: '/about', icon: Info },
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  const LegalPattern = () => <div className="legal-pattern" />

  return (
    <div className="min-h-screen bg-black relative overflow-x-hidden flex flex-col">
      <LegalPattern />

        {/* Header - Always rendered but hidden on chat pages initially */}
        <motion.header
        ref={navbarRef}
        animate={{
          backdropFilter: isNavbarResized ? "blur(20px)" : "blur(12px)",
          boxShadow: isNavbarResized
            ? "0 0 32px rgba(34, 42, 53, 0.08), 0 1px 1px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(34, 42, 53, 0.06), 0 0 8px rgba(34, 42, 53, 0.12), 0 20px 80px rgba(47, 48, 55, 0.08), 0 1px 0 rgba(255, 255, 255, 0.15) inset"
            : "0 0 20px rgba(255, 255, 255, 0.05), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 4px 16px rgba(0, 0, 0, 0.1)",
          width: isNavbarResized ? "70%" : "100%",
          marginLeft: isNavbarResized ? "auto" : "0",
          marginRight: isNavbarResized ? "auto" : "0",
          marginTop: isNavbarResized ? "0" : "0",
          borderRadius: isNavbarResized ? "2rem" : "1rem",
        }}
        transition={{
          type: "spring",
          stiffness: 350,
          damping: 30,
          mass: 0.6,
          bounce: 0.1,
          velocity: 0,
          restDelta: 0.001,
          restSpeed: 0.001,
        }}
        className={`fixed left-0 right-0 z-50 transition-all duration-700 ease-out ${
          scrollY > 50 || isChatPage()
            ? 'top-4 bg-black/85 backdrop-blur-2xl border-b border-gray-600/30 shadow-2xl shadow-white/15'
            : 'top-8 bg-black/15 backdrop-blur-xl border border-white/15 shadow-xl shadow-white/10'
        } ${isChatPage() ? `navbar-slide ${isNavbarVisible ? 'navbar-visible' : 'navbar-hidden'}` : ''}`}
        onMouseEnter={() => {
          if (isChatPage()) {
            setIsNavbarVisible(true)
            if (navbarTimeoutRef.current) {
              clearTimeout(navbarTimeoutRef.current)
            }
          }
        }}
        onMouseLeave={() => {
          if (isChatPage() && window.innerWidth >= 768) { // Only auto-hide on desktop
            navbarTimeoutRef.current = window.setTimeout(() => {
              setIsNavbarVisible(false)
            }, 1000)
          }
        }}
      >
        <div className={`transition-all duration-300 ${
          isNavbarResized ? 'max-w-6xl mx-auto px-4' : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8'
        }`}>
          <div className={`flex justify-between items-center h-16 transition-all duration-300 w-full`}>
            {/* Logo - More left positioning when normal */}
            <div className={`flex items-center ${!isNavbarResized ? 'flex-shrink-0 -ml-6' : ''}`}>
              <Link to="/" className={`flex items-center group flex-shrink-0 ${isNavbarResized ? 'space-x-2' : 'space-x-3'}`}>
                <div className="relative">
                  <div className={`${isNavbarResized ? 'w-8 h-8' : 'w-10 h-10'} bg-white rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 elegant-element`}>
                    <Scale className={`${isNavbarResized ? 'w-5 h-5' : 'w-6 h-6'} text-black`} />
                  </div>
                  <div className="absolute inset-0 bg-white rounded-lg blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
                </div>
                <div className="min-w-0">
                  <h1 className={`${isNavbarResized ? 'text-lg' : 'text-xl'} font-bold text-white font-sans truncate`}>BharatLaw<span className="text-gray-400">AI</span></h1>
                  <p className={`text-xs text-gray-400 font-light ${isNavbarResized ? 'hidden' : 'hidden sm:block'}`}>Legal Excellence & Innovation</p>
                </div>
              </Link>
            </div>

            {/* Desktop Nav - Centered */}
            <nav className={`hidden md:flex items-center justify-center flex-1 ${isNavbarResized ? 'space-x-2' : 'space-x-1'}`}>
              {primaryNavigation.map(({ name, href, icon: Icon }) => (
                <Link
                  key={name}
                  to={href}
                  className={`relative flex items-center ${isNavbarResized ? 'space-x-2 px-4' : 'space-x-3 px-6'} py-3 text-sm font-medium transition-all duration-300 group rounded-lg overflow-hidden ${
                    isActive(href)
                      ? 'bg-white/10 text-white border border-white/20 shadow-lg shadow-white/10'
                      : 'text-gray-300 hover:text-white hover:bg-white/5 hover:shadow-md hover:shadow-white/5'
                  }`}
                >
                  {/* Background glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  {/* Icon with enhanced animation */}
                  <Icon className={`w-4 h-4 transition-all duration-300 relative z-10 ${
                    isActive(href)
                      ? 'scale-110 text-yellow-400'
                      : 'group-hover:scale-125 group-hover:text-yellow-400 group-hover:rotate-3'
                  }`} />

                  {/* Text with subtle animation */}
                  <span className={`relative z-10 transition-all duration-300 ${
                    isNavbarResized ? 'hidden lg:inline' : 'inline'
                  } ${
                    isActive(href) ? 'text-yellow-300' : 'group-hover:text-yellow-200'
                  }`}>
                    {name}
                  </span>

                  {/* Bottom indicator line */}
                  <div className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 h-0.5 bg-gradient-to-r from-yellow-400 to-yellow-500 transition-all duration-300 ${
                    isActive(href)
                      ? 'w-3/4 opacity-100'
                      : 'w-0 group-hover:w-1/2 group-hover:opacity-100'
                  }`} />

                  {/* Subtle border glow */}
                  <div className="absolute inset-0 rounded-lg border border-yellow-500/0 group-hover:border-yellow-500/30 transition-all duration-300" />
                </Link>
              ))}

              <div className={`w-px h-6 bg-gray-700 ${isNavbarResized ? 'mx-3' : 'mx-4'}`}></div>

              {user ? (
                <ProfileHoverCard isNavbarResized={isNavbarResized} />
              ) : (
                <div className={`flex items-center ${isNavbarResized ? 'space-x-2' : 'space-x-2'}`}>
                  <Link to="/login" className={`${isNavbarResized ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'} font-medium text-gray-300 hover:text-white transition-colors duration-200`}>Sign In</Link>
                  <HoverBorderGradient
                    containerClassName="rounded-full"
                    as="button"
                    className={`bg-gradient-to-r from-gold to-yellow-400 text-black hover:from-gold/90 hover:to-yellow-400/90 ${isNavbarResized ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'} font-bold flex items-center justify-center shadow-lg hover:shadow-xl`}
                    duration={2}
                    clockwise={true}
                    onClick={() => navigate('/register')}
                  >
                    <span>Sign Up</span>
                  </HoverBorderGradient>
                </div>
              )}
            </nav>

            {/* Mobile Nav Toggle */}
            <button
              className={`md:hidden ${isNavbarResized ? 'p-2' : 'p-3'} text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 border border-gray-700 hover:border-white/30`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className={`${isNavbarResized ? 'w-5 h-5' : 'w-6 h-6'}`} /> : <Menu className={`${isNavbarResized ? 'w-5 h-5' : 'w-6 h-6'}`} />}
            </button>

            {/* Mobile Close Button for Chat Pages */}
            {isChatPage() && (
              <button
                onClick={() => setIsNavbarVisible(false)}
                className="md:hidden ml-2 p-2 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 border border-gray-700 hover:border-white/30 rounded-lg"
                aria-label="Close Navigation"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Mobile Nav */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-6 border-t border-gray-700 animate-slide-up">
              <nav className="space-y-2">
                {primaryNavigation.map(({ name, href, icon: Icon }) => (
                  <Link
                    key={name}
                    to={href}
                    className={`relative flex items-center space-x-4 px-4 py-3 text-sm font-medium transition-all duration-300 border-l-4 rounded-r-lg overflow-hidden group ${
                      isActive(href)
                        ? 'bg-white/10 text-white border-yellow-400 shadow-lg shadow-yellow-500/10'
                        : 'text-gray-300 hover:text-white hover:bg-white/5 border-transparent hover:border-yellow-500/50'
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {/* Background gradient effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Icon with enhanced animation */}
                    <Icon className={`w-5 h-5 transition-all duration-300 relative z-10 ${
                      isActive(href)
                        ? 'scale-110 text-yellow-400'
                        : 'group-hover:scale-125 group-hover:text-yellow-400 group-hover:rotate-3'
                    }`} />

                    {/* Text with color transition */}
                    <span className={`relative z-10 transition-colors duration-300 ${
                      isActive(href) ? 'text-yellow-300' : 'group-hover:text-yellow-200'
                    }`}>
                      {name}
                    </span>

                    {/* Right indicator */}
                    <div className={`absolute right-4 w-1 h-6 bg-gradient-to-b from-yellow-400 to-yellow-500 rounded-full transition-all duration-300 ${
                      isActive(href)
                        ? 'opacity-100 scale-100'
                        : 'opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100'
                    }`} />
                  </Link>
                ))}
                <div className="border-t border-gray-700 pt-4 mt-4 space-y-2">
                  {user ? (
                    <>
                      <Link
                        to="/chat"
                        className="relative flex items-center space-x-4 px-4 py-3 text-sm font-medium text-gray-300 hover:text-white transition-all duration-300 rounded-lg group overflow-hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <MessageCircle className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-hover:text-yellow-400 relative z-10" />
                        <span className="group-hover:text-yellow-200 relative z-10">Chat</span>
                      </Link>
                      <Link
                        to="/profile"
                        className="relative flex items-center space-x-4 px-4 py-3 text-sm font-medium text-gray-300 hover:text-white transition-all duration-300 rounded-lg group overflow-hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <User className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-hover:text-yellow-400 relative z-10" />
                        <span className="group-hover:text-yellow-200 relative z-10">My Profile</span>
                      </Link>
                      {isAdmin() && (
                        <Link
                          to="/admin"
                          className="relative flex items-center space-x-4 px-4 py-3 text-sm font-medium text-gray-300 hover:text-white transition-all duration-300 rounded-lg group overflow-hidden"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          <History className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-hover:text-yellow-400 relative z-10" />
                          <span className="group-hover:text-yellow-200 relative z-10">Admin Dashboard</span>
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="relative flex items-center space-x-4 px-4 py-3 text-sm font-medium text-red-400 hover:text-white transition-all duration-300 rounded-lg group overflow-hidden w-full text-left"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/5 to-red-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <LogOut className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-hover:text-red-300 relative z-10" />
                        <span className="group-hover:text-red-200 relative z-10">Logout</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        className="relative flex items-center space-x-4 px-4 py-3 text-sm font-medium text-gray-300 hover:text-white transition-all duration-300 rounded-lg group overflow-hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/5 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <User className="w-5 h-5 transition-all duration-300 group-hover:scale-110 group-hover:text-yellow-400 relative z-10" />
                        <span className="group-hover:text-yellow-200 relative z-10">Sign In</span>
                      </Link>
                      <HoverBorderGradient
                        containerClassName="w-full rounded-full"
                        as="button"
                        className="bg-gradient-to-r from-gold to-yellow-400 text-black hover:from-gold/90 hover:to-yellow-400/90 px-4 py-3 text-sm font-bold flex items-center justify-center w-full shadow-lg hover:shadow-xl"
                        duration={2}
                        clockwise={true}
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          navigate('/register');
                        }}
                      >
                        <span className="flex items-center space-x-2">
                          <Users className="w-5 h-5" />
                          <span>Sign Up</span>
                        </span>
                      </HoverBorderGradient>
                    </>
                  )}
                </div>
              </nav>
            </div>
          )}
        </div>
      </motion.header>

      {/* Mobile Navigation Button for Chat Pages */}
      {isChatPage() && (
        <button
          onClick={() => setIsNavbarVisible(!isNavbarVisible)}
          className="fixed top-4 left-4 z-40 md:hidden bg-black/80 backdrop-blur-md border border-gray-700/50 rounded-full p-3 shadow-lg hover:bg-black/90 transition-all duration-200"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5 text-white" />
        </button>
      )}

      {/* Main */}
      <main className={`flex-1 transition-all duration-700 ease-out delay-100 ${
        (location.pathname !== '/chat' && !location.pathname.startsWith('/chat/')) ||
        (isChatPage() && isNavbarVisible) ? 'pt-20' : isChatPage() ? 'pt-0' : 'pt-20'
      }`}>
        {children}
      </main>

      {/* Footer */}
      {location.pathname !== '/chat' && !location.pathname.startsWith('/chat/') && (
        <footer className="bg-gray-900/50 backdrop-blur-sm border-t border-gray-700 mt-auto">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Scale className="w-6 h-6 text-black" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white font-heading">BharatLaw AI</h3>
                  <p className="text-gray-400 text-sm">Legal Excellence Through Innovation</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-gray-400 text-sm leading-relaxed">
                  This platform provides general legal information for educational purposes only.
                  Not legal advice. Consult qualified attorneys for specific matters.
                </p>
              </div>
            </div>

            <div className="border-t border-gray-700 mt-6 pt-6 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-sm text-gray-400">
                © 2025 BharatLaw AI. Educational use only.
              </div>
              <div className="flex items-center space-x-6 text-sm">
                <Link to="/about" className="text-gray-400 hover:text-white transition-colors">About</Link>
                <a
                  href="https://github.com/ZaddyAman/BharatLawAIChatBot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors flex items-center space-x-1"
                >
                  <span>GitHub</span>
                </a>
                <span className="text-yellow-400 font-medium">⚖️ AI-Powered Legal Research</span>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

export default Layout