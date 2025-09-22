"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Scale, Menu, X } from "lucide-react";

// TypeScript interfaces
interface NavbarProps {
  children: React.ReactNode;
  className?: string;
}

interface NavBodyProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface NavItem {
  name: string;
  link: string;
}

interface NavItemsProps {
  items: NavItem[];
  className?: string;
  onItemClick?: () => void;
}

interface MobileNavProps {
  children: React.ReactNode;
  className?: string;
  visible?: boolean;
}

interface NavbarLogoProps {
  className?: string;
}

interface NavbarButtonProps {
  href?: string;
  as?: React.ElementType;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "dark" | "gradient";
  onClick?: () => void;
}

interface MobileNavHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface MobileNavToggleProps {
  isOpen: boolean;
  onClick: () => void;
  className?: string;
}

interface MobileNavMenuProps {
  children: React.ReactNode;
  className?: string;
  isOpen: boolean;
  onClose: () => void;
}

// Navbar Component
export const Navbar: React.FC<NavbarProps> = ({ children, className = "" }) => {
  const [scrollY, setScrollY] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);

  const handleScroll = useCallback(() => {
    const currentScrollY = window.scrollY;
    setScrollY(currentScrollY);
    setIsMinimized(currentScrollY > 100);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrollY > 50
          ? 'bg-black/90 backdrop-blur-md border-b border-gray-700 shadow-lg'
          : 'bg-transparent'
      } ${isMinimized ? 'h-16' : 'h-20'} ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
        {children}
      </div>
    </header>
  );
};

// NavBody Component
export const NavBody: React.FC<NavBodyProps> = ({
  children,
  className = "",
  visible = true
}) => {
  if (!visible) return null;

  return (
    <div className={`flex justify-between items-center w-full ${className}`}>
      {children}
    </div>
  );
};

// NavItems Component
export const NavItems: React.FC<NavItemsProps> = ({
  items,
  className = "",
  onItemClick
}) => {
  return (
    <nav className={`flex items-center space-x-1 ${className}`}>
      {items.map((item, idx) => (
        <Link
          key={idx}
          to={item.link}
          onClick={onItemClick}
          className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 rounded-md"
        >
          {item.name}
        </Link>
      ))}
    </nav>
  );
};

// MobileNav Component
export const MobileNav: React.FC<MobileNavProps> = ({
  children,
  className = "",
  visible = true
}) => {
  if (!visible) return null;

  return (
    <div className={`md:hidden ${className}`}>
      {children}
    </div>
  );
};

// NavbarLogo Component
export const NavbarLogo: React.FC<NavbarLogoProps> = ({ className = "" }) => {
  return (
    <Link to="/" className={`flex items-center space-x-3 group ${className}`}>
      <div className="relative">
        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center transition-all duration-300 group-hover:scale-110">
          <Scale className="w-6 h-6 text-black" />
        </div>
        <div className="absolute inset-0 bg-white rounded-lg blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
      </div>
      <div>
        <h1 className="text-xl font-bold text-white font-serif">
          BharatLaw<span className="text-gray-400">AI</span>
        </h1>
        <p className="text-xs text-gray-400 font-light">Legal Excellence</p>
      </div>
    </Link>
  );
};

// NavbarButton Component
export const NavbarButton: React.FC<NavbarButtonProps> = ({
  href,
  as: Component = href ? Link : "button",
  children,
  className = "",
  variant = "primary",
  onClick,
  ...props
}) => {
  const baseClasses = "px-4 py-2 text-sm font-medium transition-all duration-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2";

  const variantClasses = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500",
    dark: "bg-gray-800 text-white hover:bg-gray-700 focus:ring-gray-500",
    gradient: "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 focus:ring-blue-500"
  };

  const buttonProps = href ? { to: href } : { onClick };

  return (
    <Component
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...buttonProps}
      {...props}
    >
      {children}
    </Component>
  );
};

// MobileNavHeader Component
export const MobileNavHeader: React.FC<MobileNavHeaderProps> = ({
  children,
  className = ""
}) => {
  return (
    <div className={`flex justify-between items-center py-4 ${className}`}>
      {children}
    </div>
  );
};

// MobileNavToggle Component
export const MobileNavToggle: React.FC<MobileNavToggleProps> = ({
  isOpen,
  onClick,
  className = ""
}) => {
  return (
    <button
      onClick={onClick}
      className={`p-2 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-300 rounded-md ${className}`}
      aria-label="Toggle mobile menu"
    >
      {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
    </button>
  );
};

// MobileNavMenu Component
export const MobileNavMenu: React.FC<MobileNavMenuProps> = ({
  children,
  className = "",
  isOpen,
  onClose
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm ${className}`}
      onClick={onClose}
    >
      <div
        className="absolute right-0 top-0 h-full w-80 max-w-[90vw] bg-gray-900 shadow-xl transform transition-transform duration-300 ease-in-out"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="mt-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};