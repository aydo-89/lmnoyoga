'use client';

import { useEffect, useRef, ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'slow' | 'stagger';
  threshold?: number;
}

export default function ScrollReveal({
  children,
  className = '',
  variant = 'default',
  threshold = 0.15,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Cancels the CSS failsafe that shows content when this script never runs.
    // If the failsafe already showed it, leave it shown rather than hide it again.
    const first = variant === 'stagger' ? el.firstElementChild : el;
    const alreadyShown = first !== null && Number(getComputedStyle(first).opacity) > 0;
    el.classList.add('armed');
    if (alreadyShown) {
      el.classList.add('visible');
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        // A block much taller than the screen can never reach `threshold`,
        // so filling a good part of the screen counts too.
        const screen = entry.rootBounds?.height ?? window.innerHeight;
        if (entry.intersectionRatio >= threshold || entry.intersectionRect.height >= screen * 0.3) {
          el.classList.add('visible');
          observer.disconnect();
        }
      },
      { threshold: [0, 0.01, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12, threshold] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, variant]);

  const baseClass =
    variant === 'slow'
      ? 'reveal-slow'
      : variant === 'stagger'
        ? 'stagger-children'
        : 'reveal';

  return (
    <div ref={ref} className={`${baseClass} ${className}`}>
      {children}
    </div>
  );
}
