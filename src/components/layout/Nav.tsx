import { useState, useEffect } from 'react';
import { NAV, PERSON } from '../../data';
import { IconDownload, IconMenu, IconX } from '../icons';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight active nav link based on scroll position
  useEffect(() => {
    const sections = NAV.map((n) => document.getElementById(n.toLowerCase())).filter(Boolean);
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    sections.forEach((s) => obs.observe(s!));
    return () => obs.disconnect();
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-gray-950/85 backdrop-blur-2xl border-b border-gray-800/50 shadow-lg shadow-black/20'
          : ''
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <a
          href="#"
          className="font-bold text-lg text-gray-100 group relative"
          aria-label="Home"
        >
          <span className="gradient-text group-hover:opacity-90 transition-opacity">SG</span>
          <span className="text-gray-500 font-normal group-hover:text-gray-400 transition-colors">.dev</span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-0.5" role="navigation">
          {NAV.map((n) => {
            const isActive = active === n.toLowerCase();
            return (
              <a
                key={n}
                href={`#${n.toLowerCase()}`}
                className={`relative px-3.5 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'text-brand-400'
                    : 'text-gray-400 hover:text-gray-100 hover:bg-gray-800/50'
                }`}
              >
                {n}
                {/* Active underline indicator */}
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-brand-500 to-cyan-400 rounded-full animate-fade-in" />
                )}
              </a>
            );
          })}
          <a
            href={PERSON.resume}
            download
            className="ml-4 btn-primary text-xs gap-1.5"
          >
            <IconDownload className="w-3.5 h-3.5" /> Resume
          </a>
        </nav>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2 text-gray-400 hover:text-gray-100 hover:bg-gray-800/50 rounded-lg transition-all"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <span className={`block transition-all duration-300 ${open ? 'rotate-90 opacity-80' : 'rotate-0'}`}>
            {open ? <IconX /> : <IconMenu />}
          </span>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-gray-950/98 backdrop-blur-2xl border-t border-gray-800/60 animate-slide-down">
          <div className="px-4 py-4 space-y-1">
            {NAV.map((n) => {
              const isActive = active === n.toLowerCase();
              return (
                <a
                  key={n}
                  href={`#${n.toLowerCase()}`}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl transition-all ${
                    isActive
                      ? 'text-brand-400 bg-brand-500/10 border border-brand-500/20'
                      : 'text-gray-300 hover:text-gray-100 hover:bg-gray-800/50'
                  }`}
                >
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-brand-500 flex-shrink-0" />}
                  {n}
                </a>
              );
            })}
            <div className="pt-2">
              <a
                href={PERSON.resume}
                download
                className="btn-primary w-full justify-center py-2.5"
              >
                <IconDownload className="w-4 h-4" /> Download Resume
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
