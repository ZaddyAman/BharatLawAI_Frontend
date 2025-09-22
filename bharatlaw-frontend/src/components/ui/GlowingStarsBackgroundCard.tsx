"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "../../utils/cn";

export const GlowingStarsBackgroundCard = ({
  className,
  children,
  icon,
  title,
  description,
}: {
  className?: string;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  title?: string;
  description?: string;
}) => {
  const [mouseEnter, setMouseEnter] = useState(false);

  return (
    <div
      onMouseEnter={() => {
        setMouseEnter(true);
      }}
      onMouseLeave={() => {
        setMouseEnter(false);
      }}
      className={cn(
        "bg-gray-900/90 backdrop-blur-sm p-6 max-w-md h-full w-full rounded-xl border border-gray-700/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 relative overflow-hidden",
        className
      )}
    >
      {/* Icon Section */}
      {icon && (
        <div className="flex justify-center items-center mb-4 relative z-20">
          <div className="w-16 h-16 bg-white/10 border border-white/20 rounded-full flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
            {icon}
          </div>
        </div>
      )}

      {/* Stars Background */}
      <div className="absolute inset-0 opacity-60">
        <Illustration mouseEnter={mouseEnter} />
      </div>

      {/* Content */}
      <div className="relative z-20 text-center">
        {title && (
          <h2 className="font-bold text-2xl text-white mb-3 font-heading improved-readability">
            {title}
          </h2>
        )}
        {description && (
          <p className="text-gray-300 leading-relaxed text-sm font-body improved-readability">
            {description}
          </p>
        )}
        {children}
      </div>
    </div>
  );
};

export const Illustration = ({ mouseEnter }: { mouseEnter: boolean }) => {
  const stars = 108;
  const columns = 18;

  const [glowingStars, setGlowingStars] = useState<number[]>([]);

  const highlightedStars = useRef<number[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      highlightedStars.current = Array.from({ length: 5 }, () =>
        Math.floor(Math.random() * stars)
      );
      setGlowingStars([...highlightedStars.current]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="h-full w-full absolute inset-0"
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: `1px`,
      }}
    >
      {[...Array(stars)].map((_, starIdx) => {
        const isGlowing = glowingStars.includes(starIdx);
        const delay = (starIdx % 10) * 0.1;
        const staticDelay = starIdx * 0.01;
        return (
          <div
            key={`matrix-col-${starIdx}}`}
            className="relative flex items-center justify-center"
          >
            <Star
              isGlowing={mouseEnter ? true : isGlowing}
              delay={mouseEnter ? staticDelay : delay}
            />
            {mouseEnter && <Glow delay={staticDelay} />}
            <AnimatePresence mode="wait">
              {isGlowing && <Glow delay={delay} />}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

const Star = ({ isGlowing, delay }: { isGlowing: boolean; delay: number }) => {
  return (
    <motion.div
      key={delay}
      initial={{
        scale: 1,
      }}
      animate={{
        scale: isGlowing ? [1, 1.2, 2.5, 2.2, 1.5] : 1,
        background: isGlowing ? "#F59E0B" : "#666", // Gold color for glowing
      }}
      transition={{
        duration: 2,
        ease: "easeInOut",
        delay: delay,
      }}
      className={cn("bg-[#666] h-[1px] w-[1px] rounded-full relative z-20")}
    ></motion.div>
  );
};

const Glow = ({ delay }: { delay: number }) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      transition={{
        duration: 2,
        ease: "easeInOut",
        delay: delay,
      }}
      exit={{
        opacity: 0,
      }}
      className="absolute left-1/2 -translate-x-1/2 z-10 h-[4px] w-[4px] rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 blur-[1px] shadow-2xl shadow-yellow-400/50"
    />
  );
};