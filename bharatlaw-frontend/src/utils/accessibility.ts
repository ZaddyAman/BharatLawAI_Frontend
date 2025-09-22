// Accessibility utilities for BharatLaw AI
export interface KeyboardNavigationOptions {
  onEnter?: () => void;
  onSpace?: () => void;
  onEscape?: () => void;
  onArrowUp?: () => void;
  onArrowDown?: () => void;
  onArrowLeft?: () => void;
  onArrowRight?: () => void;
  preventDefault?: boolean;
}

export class KeyboardNavigation {
  private element: HTMLElement;
  private options: KeyboardNavigationOptions;
  private isActive: boolean = false;

  constructor(element: HTMLElement, options: KeyboardNavigationOptions = {}) {
    this.element = element;
    this.options = options;
    this.bindEvents();
  }

  private bindEvents() {
    this.element.addEventListener('keydown', this.handleKeyDown.bind(this));
    this.element.addEventListener('focus', this.handleFocus.bind(this));
    this.element.addEventListener('blur', this.handleBlur.bind(this));
  }

  private handleKeyDown(event: KeyboardEvent) {
    const { key } = event;
    let handled = false;

    switch (key) {
      case 'Enter':
        if (this.options.onEnter) {
          this.options.onEnter();
          handled = true;
        }
        break;
      case ' ':
        if (this.options.onSpace) {
          event.preventDefault();
          this.options.onSpace();
          handled = true;
        }
        break;
      case 'Escape':
        if (this.options.onEscape) {
          this.options.onEscape();
          handled = true;
        }
        break;
      case 'ArrowUp':
        if (this.options.onArrowUp) {
          this.options.onArrowUp();
          handled = true;
        }
        break;
      case 'ArrowDown':
        if (this.options.onArrowDown) {
          this.options.onArrowDown();
          handled = true;
        }
        break;
      case 'ArrowLeft':
        if (this.options.onArrowLeft) {
          this.options.onArrowLeft();
          handled = true;
        }
        break;
      case 'ArrowRight':
        if (this.options.onArrowRight) {
          this.options.onArrowRight();
          handled = true;
        }
        break;
    }

    if (handled && this.options.preventDefault !== false) {
      event.preventDefault();
    }
  }

  private handleFocus() {
    this.isActive = true;
    this.element.setAttribute('aria-expanded', 'true');
  }

  private handleBlur() {
    this.isActive = false;
    this.element.setAttribute('aria-expanded', 'false');
  }

  destroy() {
    this.element.removeEventListener('keydown', this.handleKeyDown.bind(this));
    this.element.removeEventListener('focus', this.handleFocus.bind(this));
    this.element.removeEventListener('blur', this.handleBlur.bind(this));
  }

  isElementActive(): boolean {
    return this.isActive;
  }
}

// Screen reader announcements
export class ScreenReader {
  private static announcementElement: HTMLElement | null = null;

  static init() {
    try {
      // Create a hidden element for screen reader announcements
      if (!this.announcementElement && typeof document !== 'undefined') {
        this.announcementElement = document.createElement('div');
        this.announcementElement.setAttribute('aria-live', 'polite');
        this.announcementElement.setAttribute('aria-atomic', 'true');
        this.announcementElement.style.position = 'absolute';
        this.announcementElement.style.left = '-10000px';
        this.announcementElement.style.width = '1px';
        this.announcementElement.style.height = '1px';
        this.announcementElement.style.overflow = 'hidden';

        // Ensure document.body exists before appending
        if (document.body) {
          document.body.appendChild(this.announcementElement);
        } else {
          // If body doesn't exist yet, wait for DOM ready
          document.addEventListener('DOMContentLoaded', () => {
            if (document.body && !this.announcementElement) {
              this.announcementElement = document.createElement('div');
              this.announcementElement.setAttribute('aria-live', 'polite');
              this.announcementElement.setAttribute('aria-atomic', 'true');
              this.announcementElement.style.position = 'absolute';
              this.announcementElement.style.left = '-10000px';
              this.announcementElement.style.width = '1px';
              this.announcementElement.style.height = '1px';
              this.announcementElement.style.overflow = 'hidden';
              document.body.appendChild(this.announcementElement);
            }
          });
        }
      }
    } catch (error) {
      console.warn('[Accessibility] Failed to initialize screen reader:', error);
    }
  }

  static announce(message: string, priority: 'polite' | 'assertive' = 'polite') {
    try {
      if (!this.announcementElement) {
        this.init();
      }

      if (this.announcementElement) {
        this.announcementElement.setAttribute('aria-live', priority);
        this.announcementElement.textContent = message;

        // Clear after a delay to allow re-announcement of same message
        setTimeout(() => {
          if (this.announcementElement) {
            this.announcementElement.textContent = '';
          }
        }, 1000);
      }
    } catch (error) {
      console.warn('[Accessibility] Failed to announce message:', error);
    }
  }

  static announceError(message: string) {
    this.announce(`Error: ${message}`, 'assertive');
  }

  static announceSuccess(message: string) {
    this.announce(`Success: ${message}`, 'polite');
  }

  static announceLoading(message: string) {
    this.announce(`Loading: ${message}`, 'polite');
  }
}

// Focus management utilities
export class FocusManager {
  private static previouslyFocusedElement: HTMLElement | null = null;

  static saveFocus() {
    this.previouslyFocusedElement = document.activeElement as HTMLElement;
  }

  static restoreFocus() {
    if (this.previouslyFocusedElement && this.previouslyFocusedElement.focus) {
      this.previouslyFocusedElement.focus();
    }
  }

  static trapFocus(container: HTMLElement) {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    container.addEventListener('keydown', handleTabKey);

    // Return cleanup function
    return () => {
      container.removeEventListener('keydown', handleTabKey);
    };
  }

  static moveFocus(element: HTMLElement) {
    if (element && element.focus) {
      element.focus();
      // Scroll into view if needed
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

// Skip link component utility
export function createSkipLink(targetId: string, text: string): HTMLElement {
  const skipLink = document.createElement('a');
  skipLink.href = `#${targetId}`;
  skipLink.textContent = text;
  skipLink.className = 'skip-link';
  skipLink.style.cssText = `
    position: absolute;
    top: -40px;
    left: 6px;
    background: #1e293b;
    color: white;
    padding: 8px 16px;
    text-decoration: none;
    border-radius: 4px;
    z-index: 1000;
    font-weight: 600;
  `;

  skipLink.addEventListener('focus', () => {
    skipLink.style.top = '6px';
  });

  skipLink.addEventListener('blur', () => {
    skipLink.style.top = '-40px';
  });

  return skipLink;
}

// Initialize accessibility features
export function initAccessibility() {
  ScreenReader.init();

  // Add skip links
  const mainContent = document.querySelector('main') || document.querySelector('[role="main"]');
  if (mainContent) {
    mainContent.id = mainContent.id || 'main-content';
    const skipLink = createSkipLink('main-content', 'Skip to main content');
    document.body.insertBefore(skipLink, document.body.firstChild);
  }

  // Add focus-visible polyfill for better focus indicators
  const style = document.createElement('style');
  style.textContent = `
    .focus-visible:focus-visible {
      outline: 2px solid #3b82f6;
      outline-offset: 2px;
    }
  `;
  document.head.appendChild(style);

  console.log('[Accessibility] Initialized accessibility features');
}

// React hooks for accessibility
import { useEffect, useRef } from 'react';

export function useKeyboardNavigation(options: KeyboardNavigationOptions) {
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (elementRef.current) {
      const keyboardNav = new KeyboardNavigation(elementRef.current, options);

      return () => {
        keyboardNav.destroy();
      };
    }
  }, [options]);

  return elementRef;
}

export function useScreenReader() {
  return {
    announce: ScreenReader.announce,
    announceError: ScreenReader.announceError,
    announceSuccess: ScreenReader.announceSuccess,
    announceLoading: ScreenReader.announceLoading,
  };
}

export function useFocusTrap(isActive: boolean) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isActive && containerRef.current) {
      const cleanup = FocusManager.trapFocus(containerRef.current);
      return cleanup;
    }
  }, [isActive]);

  return containerRef;
}