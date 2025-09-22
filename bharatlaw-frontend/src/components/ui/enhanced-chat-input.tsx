"use client";

import { AnimatePresence, motion, useSpring, useMotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../utils/cn";
import { Send } from "lucide-react";

interface EnhancedChatInputProps {
  placeholders: string[];
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  value: string;
  disabled?: boolean;
  isLoading?: boolean;
}

export function EnhancedChatInput({
  placeholders,
  onChange,
  onSubmit,
  value,
  disabled = false,
  isLoading = false,
}: EnhancedChatInputProps) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [animating, setAnimating] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Physics-based height animation
  const heightMotionValue = useMotionValue(56); // Default height (3.5rem)
  const heightSpring = useSpring(heightMotionValue, {
    stiffness: 400,
    damping: 30,
    mass: 0.8,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const newDataRef = useRef<any[]>([]);

  // Auto-resize textarea based on content
  const adjustHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height to measure scrollHeight
    textarea.style.height = 'auto';

    // Calculate new height with constraints
    const scrollHeight = textarea.scrollHeight;
    const minHeight = 56; // 3.5rem
    const maxHeight = 200; // 12.5rem (max height before scrollbar)

    const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);

    // Update motion value for smooth animation
    heightMotionValue.set(newHeight);

    // Apply height to textarea
    textarea.style.height = `${newHeight}px`;

    // Show scrollbar if content exceeds max height
    textarea.style.overflowY = scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [heightMotionValue]);

  // Start placeholder animation
  const startAnimation = () => {
    intervalRef.current = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
    }, 3000);
  };

  // Handle visibility change
  const handleVisibilityChange = () => {
    if (document.visibilityState !== "visible" && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    } else if (document.visibilityState === "visible") {
      startAnimation();
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      if (e.shiftKey) {
        // Shift+Enter: Allow new line
        return; // Let default behavior happen
      } else {
        // Enter: Submit form
        e.preventDefault();
        if (!disabled && !isLoading && value.trim()) {
          handleSubmit(e as any);
        }
      }
    }
  };

  // Vanish and submit animation - simplified for mobile performance
  const vanishAndSubmit = () => {
    // Skip animation on mobile devices for better performance
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
      const valueToSubmit = textareaRef.current?.value || "";
      if (valueToSubmit && textareaRef.current) {
        onChange("");
        onSubmit({ preventDefault: () => {} } as any);
      }
      return;
    }

    setAnimating(true);
    draw();

    const valueToSubmit = textareaRef.current?.value || "";
    if (valueToSubmit && textareaRef.current) {
      const maxX = newDataRef.current.reduce(
        (prev, current) => (current.x > prev ? current.x : prev),
        0
      );
      animate(maxX);
    }
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!disabled && !isLoading && value.trim()) {
      vanishAndSubmit();
      onSubmit(e);
    }
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    adjustHeight();
  };

  // Handle focus/blur
  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  // Initialize placeholder animation
  useEffect(() => {
    startAnimation();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [placeholders]);

  // Canvas drawing for vanish effect
  const draw = useCallback(() => {
    if (!textareaRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 800;
    canvas.height = 800;
    ctx.clearRect(0, 0, 800, 800);
    const computedStyles = getComputedStyle(textareaRef.current);

    const fontSize = parseFloat(computedStyles.getPropertyValue("font-size"));
    ctx.font = `${fontSize * 2}px ${computedStyles.fontFamily}`;
    ctx.fillStyle = "#FFF";
    ctx.fillText(value, 16, 40);

    const imageData = ctx.getImageData(0, 0, 800, 800);
    const pixelData = imageData.data;
    const newData: any[] = [];

    for (let t = 0; t < 800; t++) {
      let i = 4 * t * 800;
      for (let n = 0; n < 800; n++) {
        let e = i + 4 * n;
        if (
          pixelData[e] !== 0 &&
          pixelData[e + 1] !== 0 &&
          pixelData[e + 2] !== 0
        ) {
          newData.push({
            x: n,
            y: t,
            color: [
              pixelData[e],
              pixelData[e + 1],
              pixelData[e + 2],
              pixelData[e + 3],
            ],
          });
        }
      }
    }

    newDataRef.current = newData.map(({ x, y, color }) => ({
      x,
      y,
      r: 1,
      color: `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${color[3]})`,
    }));
  }, [value]);

  // Vanish animation
  const animate = (start: number) => {
    const animateFrame = (pos: number = 0) => {
      requestAnimationFrame(() => {
        const newArr = [];
        for (let i = 0; i < newDataRef.current.length; i++) {
          const current = newDataRef.current[i];
          if (current.x < pos) {
            newArr.push(current);
          } else {
            if (current.r <= 0) {
              current.r = 0;
              continue;
            }
            current.x += Math.random() > 0.5 ? 1 : -1;
            current.y += Math.random() > 0.5 ? 1 : -1;
            current.r -= 0.05 * Math.random();
            newArr.push(current);
          }
        }
        newDataRef.current = newArr;
        const ctx = canvasRef.current?.getContext("2d");
        if (ctx) {
          ctx.clearRect(pos, 0, 800, 800);
          newDataRef.current.forEach((t) => {
            const { x: n, y: i, r: s, color: color } = t;
            if (n > pos) {
              ctx.beginPath();
              ctx.rect(n, i, s, s);
              ctx.fillStyle = color;
              ctx.strokeStyle = color;
              ctx.stroke();
            }
          });
        }
        if (newDataRef.current.length > 0) {
          animateFrame(pos - 8);
        } else {
          onChange("");
          setAnimating(false);
        }
      });
    };
    animateFrame(start);
  };

  // Adjust height when value changes
  useEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  // Auto-focus textarea when component mounts
  useEffect(() => {
    if (textareaRef.current && !disabled) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  return (
    <motion.form
      ref={formRef}
      className={cn(
        "w-full relative max-w-4xl mx-auto bg-gray-800/50 dark:bg-zinc-800 rounded-2xl overflow-hidden shadow-[0px_2px_3px_-1px_rgba(0,0,0,0.1),_0px_1px_0px_0px_rgba(25,28,33,0.02),_0px_0px_0px_1px_rgba(25,28,33,0.08)] transition-all duration-300 border border-gray-700/60",
        value && "border-yellow-500/30",
        disabled && "opacity-50 cursor-not-allowed"
      )}
      onSubmit={handleSubmit}
      style={{
        height: heightSpring,
      }}
    >
      {/* Canvas for vanish effect */}
      <canvas
        className={cn(
          "absolute pointer-events-none text-base transform scale-50 top-[20%] left-2 sm:left-8 origin-top-left filter invert dark:invert-0 pr-20 opacity-0",
          animating && "opacity-100"
        )}
        ref={canvasRef}
      />

      {/* Corner border glow lines */}
      <motion.div
        className="absolute -top-1 -left-1 w-8 h-0.5 bg-yellow-500/60"
        animate={{
          opacity: isFocused ? 1 : 0,
          scaleX: isFocused ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeOut",
        }}
        style={{ transformOrigin: 'left' }}
      />
      <motion.div
        className="absolute -top-1 -left-1 w-0.5 h-8 bg-yellow-500/60"
        animate={{
          opacity: isFocused ? 1 : 0,
          scaleY: isFocused ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeOut",
        }}
        style={{ transformOrigin: 'top' }}
      />
      <motion.div
        className="absolute -bottom-1 -right-1 w-8 h-0.5 bg-yellow-500/60"
        animate={{
          opacity: isFocused ? 1 : 0,
          scaleX: isFocused ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeOut",
        }}
        style={{ transformOrigin: 'right' }}
      />
      <motion.div
        className="absolute -bottom-1 -right-1 w-0.5 h-8 bg-yellow-500/60"
        animate={{
          opacity: isFocused ? 1 : 0,
          scaleY: isFocused ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeOut",
        }}
        style={{ transformOrigin: 'bottom' }}
      />

      {/* Content container */}
      <div className="relative h-full p-3 md:p-4">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          disabled={disabled}
          placeholder=""
          className={cn(
            "w-full resize-none border-none bg-transparent text-sm sm:text-base text-white placeholder-transparent focus:outline-none focus:ring-0 min-h-[2rem] max-h-[12rem] leading-relaxed",
            "scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent",
            disabled && "cursor-not-allowed"
          )}
          style={{
            height: 'auto',
            minHeight: '2rem',
            maxHeight: '12rem',
          }}
        />

        {/* Placeholder animation */}
        <div className="absolute inset-3 md:inset-4 pointer-events-none flex items-start">
          <AnimatePresence mode="wait">
            {!value && !isFocused && (
              <motion.p
                initial={{
                  y: 2,
                  opacity: 0,
                }}
                animate={{
                  y: 0,
                  opacity: 1,
                }}
                exit={{
                  y: -8,
                  opacity: 0,
                }}
                transition={{
                  duration: 0.2,
                  ease: "easeOut",
                }}
                key={`current-placeholder-${currentPlaceholder}`}
                className="text-sm sm:text-base font-normal text-gray-400 truncate max-w-[calc(100%-4rem)]"
              >
                {placeholders[currentPlaceholder]}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Submit button */}
        <motion.button
          type="submit"
          disabled={!value.trim() || disabled || isLoading}
          className={cn(
            "absolute right-3 md:right-4 top-4 z-10 h-8 w-8 md:h-8 md:w-8 rounded-full transition-all duration-200 flex items-center justify-center shadow-lg",
            "disabled:bg-gray-600 disabled:cursor-not-allowed",
            value.trim() && !disabled && !isLoading
              ? "bg-yellow-500 hover:bg-yellow-400 text-black shadow-yellow-500/25"
              : "bg-gray-600 text-gray-400"
          )}
          whileHover={value.trim() && !disabled && !isLoading ? { scale: 1.05 } : {}}
          whileTap={value.trim() && !disabled && !isLoading ? { scale: 0.95 } : {}}
        >
          <motion.div
            animate={{
              rotate: isLoading ? 360 : 0,
            }}
            transition={{
              duration: isLoading ? 1 : 0.2,
              repeat: isLoading ? Infinity : 0,
              ease: "linear",
            }}
          >
            <Send className="h-4 w-4" />
          </motion.div>
        </motion.button>

      </div>
    </motion.form>
  );
}