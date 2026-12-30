'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: '/about', label: 'About' },
  { href: '/offerings', label: 'Offerings' },
  { href: '/contact', label: 'Contact' },
];

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const isHome = pathname === '/';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    // While the menu covers the page, keep focus, taps and scrolling off it.
    const main = document.querySelector('main');
    const root = document.documentElement;
    main?.setAttribute('inert', '');
    root.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    // In rem like Tailwind's md:, so both switch together at any font size.
    const wide = window.matchMedia('(min-width: 48rem)');
    const close = () => setIsOpen(false);

    document.addEventListener('keydown', handleKey);
    wide.addEventListener('change', close);
    // Back can change only the #hash, which leaves the pathname as it was.
    window.addEventListener('popstate', close);
    return () => {
      main?.removeAttribute('inert');
      root.style.overflow = '';
      document.removeEventListener('keydown', handleKey);
      wide.removeEventListener('change', close);
      window.removeEventListener('popstate', close);
    };
  }, [isOpen]);

  const logoOpacity = isHome
    ? scrolled
      ? 'text-[#f4f4f4]/30'
      : 'text-[#f4f4f4]/10'
    : 'text-[#f4f4f4]/60';

  return (
    <nav aria-label="Main" className="fixed top-0 left-0 right-0 z-50">
      {!isOpen && (
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:top-3 focus:left-3 focus:bg-[#0a0a0a] focus:px-4 focus:py-3 text-[#f4f4f4]"
        >
          Skip to content
        </a>
      )}

      {/* The blur sits on this bar, not on <nav>: a backdrop filter would
          confine the full-screen menu below to the height of the bar. */}
      <div
        className={`relative z-10 transition-all duration-500 ${
          scrolled && !isOpen ? 'bg-[#0a0a0a]/90 backdrop-blur-md' : 'bg-transparent'
        } ${isOpen ? 'pointer-events-none' : ''}`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="relative z-10 py-2 pointer-events-auto" onClick={() => setIsOpen(false)}>
              <span
                className={`font-display text-2xl font-semibold tracking-editorial transition-colors duration-700 ${logoOpacity}`}
              >
                LMNO
              </span>
            </Link>

            <div className="hidden md:flex items-center space-x-10">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={pathname === link.href ? 'page' : undefined}
                  className="text-[#f4f4f4]/70 hover:text-[#f4f4f4] text-sm tracking-wide-editorial uppercase transition-colors duration-300"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <button
              ref={buttonRef}
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden relative z-10 pointer-events-auto -mr-2 flex h-11 w-11 items-center justify-center"
              aria-label="Menu"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              <span className="w-6 flex flex-col gap-1.5">
                <span className={`block h-px bg-[#f4f4f4] transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
                <span className={`block h-px bg-[#f4f4f4] transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
                <span className={`block h-px bg-[#f4f4f4] transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`md:hidden fixed inset-0 bg-[#0a0a0a] transition-all duration-500 flex overflow-y-auto ${
          isOpen ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
      >
        <div className="m-auto py-20 flex flex-col items-center space-y-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className="font-display text-3xl tracking-editorial text-[#f4f4f4]/80 hover:text-[#f4f4f4] transition-colors duration-300"
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
