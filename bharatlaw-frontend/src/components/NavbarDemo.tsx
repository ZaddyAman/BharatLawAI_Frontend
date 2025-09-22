"use client";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarLogo,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "./ui/resizable-navbar";
import { useState } from "react";

export function NavbarDemo() {
  const navItems = [
    {
      name: "Chat",
      link: "/chat",
    },
    {
      name: "Legal Library",
      link: "/library",
    },
    {
      name: "Guides",
      link: "/guides",
    },
    {
      name: "About",
      link: "/about",
    },
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="relative w-full min-h-screen bg-gray-900">
      <Navbar>
        {/* Desktop Navigation */}
        <NavBody>
          <NavbarLogo />
          <NavItems items={navItems} />
          <div className="flex items-center gap-4">
            <NavbarButton variant="secondary">Login</NavbarButton>
            <NavbarButton variant="primary">Book a call</NavbarButton>
          </div>
        </NavBody>

        {/* Mobile Navigation */}
        <MobileNav>
          <MobileNavHeader>
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>

          <MobileNavMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
          >
            {navItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-3 px-4 text-neutral-300 hover:text-white hover:bg-white/10 transition-colors duration-300"
              >
                <span className="block">{item.name}</span>
              </a>
            ))}
            <div className="flex w-full flex-col gap-4 mt-6">
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="secondary"
                className="w-full"
              >
                Login
              </NavbarButton>
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full"
              >
                Book a call
              </NavbarButton>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>

      {/* Demo Content */}
      <main className="pt-20 px-4">
        <div className="container mx-auto p-8">
          <h1 className="mb-4 text-center text-3xl font-bold text-white">
            Resizable Navbar Demo
          </h1>
          <p className="mb-10 text-center text-sm text-gray-400">
            Scroll down to see the navbar resize. The navbar height changes and background becomes more opaque on scroll.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            {Array.from({ length: 20 }, (_, i) => (
              <div
                key={i}
                className="h-60 bg-gray-800 border border-gray-700 flex items-center justify-center rounded-lg p-4 shadow-sm"
              >
                <h2 className="text-xl font-medium text-white">Box {i + 1}</h2>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default NavbarDemo;