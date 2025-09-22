import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Scale, Gavel, Users, Shield } from 'lucide-react';
import { BackgroundBeams } from '../components/ui/LegalBackgroundBeams';
import { GlowingStarsBackgroundCard } from '../components/ui/GlowingStarsBackgroundCard';
import { FlipWords } from '../components/ui/FlipWords';
import { HoverBorderGradient } from '../components/ui/HoverBorderGradient';
import { MaskContainer } from '../components/ui/svg-mask-effect';
import './LandingPage.css';

const LandingPage: React.FC = () => {
  const mainRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isVisible, setIsVisible] = useState(false);


  // Intersection Observer for lazy loading video
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    if (mainRef.current) {
      observer.observe(mainRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // Simple text scramble effect (much lighter than GSAP)
  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;

    const originalText = title.textContent || '';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ@#$%&';
    let charIndex = 0;
    let interval: number;

    const scramble = () => {
      interval = setInterval(() => {
        title.textContent = originalText
          .split('')
          .map((letter, index) => {
            if (index < charIndex) {
              return originalText[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('');

        if (charIndex >= originalText.length) {
          clearInterval(interval);
          title.textContent = originalText;
        }
        charIndex++;
      }, 50);
    };

    const startTimeout = setTimeout(scramble, 300);
    return () => {
      clearTimeout(startTimeout);
      if (interval) clearInterval(interval);
    };
  }, []);


  return (
    <div ref={mainRef} className="landing-container relative min-h-screen">
      {/* Background Beams */}
      <BackgroundBeams className="absolute inset-0" />

      {/* Hero Section with CSS animations */}
      <div className="content-section hero-section relative z-10">
        <h1 ref={titleRef} className="main-title animate-fade-in text-display font-heading font-black text-white improved-readability">BHARATLAW</h1>
        <div className="subtitle animate-slide-up flex items-center justify-center gap-2 text-body-large font-body text-gray-200 improved-readability">
          <span>Your</span>
          <FlipWords
            words={["Advocate", "Legal Assistant", "Justice Partner", "Law Guide"]}
            duration={4000}
            className="text-gold font-semibold"
          />
          <span>in the Digital Age</span>
        </div>
        <HoverBorderGradient
          containerClassName="animate-slide-up-delayed"
          as="button"
          className="bg-gradient-to-r from-gold to-yellow-400 text-black hover:from-gold/90 hover:to-yellow-400/90 px-4 py-2 text-base font-bold flex items-center justify-center shadow-lg hover:shadow-xl whitespace-nowrap"
          duration={1.5}
          clockwise={true}
          onClick={() => window.location.href = '/register'}
        >
          <span className="flex items-center space-x-2">
            <span>Sign Up Now</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </HoverBorderGradient>
      </div>

      {/* Service Sections with Animated Star Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-16 relative z-10">
        <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <GlowingStarsBackgroundCard
            icon={<Scale size={48} className="text-white" />}
            title="Constitutional Law"
            description="Fundamental rights, constitutional interpretation, and judicial review."
          />
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <GlowingStarsBackgroundCard
            icon={<Gavel size={48} className="text-white" />}
            title="Criminal Law"
            description="IPC, CrPC, evidence law, and criminal procedure."
          />
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          <GlowingStarsBackgroundCard
            icon={<Users size={48} className="text-white" />}
            title="Civil Litigation"
            description="Contract disputes, property law, and civil procedures."
          />
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
          <GlowingStarsBackgroundCard
            icon={<Shield size={48} className="text-white" />}
            title="Corporate Law"
            description="Company law, securities regulation, and compliance."
          />
        </div>
      </div>

      {/* SVG Mask Effect Section */}
      <div className="content-section relative z-10">
        <MaskContainer
          revealText={
            <p className="mx-auto max-w-4xl text-center text-2xl font-bold text-white improved-readability">
              Justice is not just a word, it's a promise. BharatLaw AI brings
              clarity to complexity, making legal knowledge accessible to all.
            </p>
          }
          className="h-[30rem] rounded-md border border-gray-700/50"
          size={20}
          revealSize={400}
        >
          Experience the power of{" "}
          <span className="text-yellow-500 font-semibold">AI-driven legal research</span> with
          comprehensive Indian law database and{" "}
          <span className="text-yellow-500 font-semibold">intelligent analysis</span>.
        </MaskContainer>
      </div>

      {/* Final Section */}
      <div className="content-section final-section relative z-10">
        <h2 className="text-heading-1 font-heading font-bold text-white mb-6 improved-readability">Ready to Begin?</h2>
        <HoverBorderGradient
          containerClassName="rounded-full"
          as="button"
          className="bg-gradient-to-r from-gold to-yellow-400 text-black hover:from-gold/90 hover:to-yellow-400/90 px-6 py-3 text-lg font-bold flex items-center justify-center shadow-lg hover:shadow-xl"
          duration={1.5}
          clockwise={true}
          onClick={() => window.location.href = '/login'}
        >
          <span>Login to Chat</span>
        </HoverBorderGradient>
      </div>
    </div>
  );
};

export default LandingPage;
