import { useEffect, useRef, useState } from 'react';
import { GraduationCap, ScrollText } from 'lucide-react';
import { CERTS, EDUCATION } from '../../data';
import { IconAward } from '../icons';
import Section from '../ui/Section';

// ─── Intersection reveal hook ─────────────────────────────────────────────────
function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

// ─── Mouse-tracking glint spotlight ──────────────────────────────────────────
function Glint({ accent = false }: { accent?: boolean }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
    };
    el.addEventListener('mousemove', move);
    el.addEventListener('mouseenter', () => setOn(true));
    el.addEventListener('mouseleave', () => setOn(false));
    return () => el.removeEventListener('mousemove', move);
  }, []);

  return (
    <div
      ref={ref}
      className="absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-300"
      style={{
        opacity: on ? 1 : 0,
        background: `radial-gradient(200px circle at ${pos.x}% ${pos.y}%,
          ${accent ? 'rgba(31,164,108,0.10)' : 'rgba(255,255,255,0.04)'} 0%,
          transparent 70%)`,
      }}
    />
  );
}

// ─── Animated score counter ───────────────────────────────────────────────────
function ScoreReveal({ score, visible, highlight }: { score: string; visible: boolean; highlight: boolean }) {
  // Extract numeric part if present e.g. "8.5 / 10" or "First Class"
  const numMatch = score.match(/[\d.]+/);
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    if (!visible || !numMatch) { setDisplayed(score); return; }
    const target = parseFloat(numMatch[0]);
    const start = performance.now();
    const duration = 1000;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const current = (ease * target).toFixed(score.includes('.') ? 1 : 0);
      setDisplayed(score.replace(numMatch[0], current));
      if (t < 1) requestAnimationFrame(tick);
    };
    const id = setTimeout(() => requestAnimationFrame(tick), 400);
    return () => clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, score]);

  return (
    <span
      className={`text-sm font-bold tabular-nums transition-all duration-500
                  ${highlight ? 'gradient-text' : 'text-gray-400'}
                  ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}
      style={{ transitionDelay: '500ms' }}
    >
      {displayed || score}
    </span>
  );
}

// ─── Education card ───────────────────────────────────────────────────────────
function EduCard({
  edu,
  index,
  highlight,
}: {
  edu: (typeof EDUCATION)[number];
  index: number;
  highlight: boolean;
}) {
  const { ref, visible } = useReveal(0.2);

  return (
    <div
      ref={ref}
      className={`card relative overflow-hidden group
                  flex flex-col sm:flex-row sm:items-center gap-5 p-6
                  hover:border-brand-500/40 hover:-translate-y-0.5
                  hover:shadow-xl hover:shadow-brand-500/5
                  transition-all duration-500
                  ${highlight ? 'border-brand-500/25' : ''}`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.98)',
        transition: 'opacity 600ms ease, transform 600ms cubic-bezier(.4,0,.2,1)',
        transitionDelay: `${index * 110}ms`,
      }}
    >
      {/* Glint spotlight */}
      <Glint accent={highlight} />

      {/* Left accent bar */}
      <div
        className={`absolute left-0 top-4 bottom-4 w-0.5 rounded-full
                    ${highlight
                      ? 'bg-gradient-to-b from-brand-400 via-brand-500 to-transparent'
                      : 'bg-gray-700/50'
                    }`}
        style={{
          transform: visible ? 'scaleY(1)' : 'scaleY(0)',
          transformOrigin: 'top',
          transition: 'transform 700ms cubic-bezier(.4,0,.2,1)',
          transitionDelay: `${index * 110 + 200}ms`,
        }}
      />

      {/* Top sweep line */}
      <div className="absolute top-0 left-0 right-0 h-px overflow-hidden pointer-events-none">
        <div
          style={{
            height: '100%',
            background: highlight
              ? 'linear-gradient(90deg, transparent, #1fa46c, #34d399, transparent)'
              : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)',
            transform: visible ? 'translateX(0%)' : 'translateX(-100%)',
            transition: 'transform 1s cubic-bezier(.4,0,.2,1)',
            transitionDelay: `${index * 110 + 100}ms`,
          }}
        />
      </div>

      {/* Icon */}
      <div
        className={`text-2xl flex-shrink-0 w-14 h-14 flex items-center justify-center
                     rounded-2xl transition-all duration-300
                     group-hover:scale-110 group-hover:rotate-3
                     ${highlight
                       ? 'bg-brand-500/15 shadow-[0_0_16px_rgba(31,164,108,0.2)]'
                       : 'bg-gray-800/60 group-hover:bg-gray-700/60'
                     }`}
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1) rotate(0deg)' : 'scale(0.5) rotate(-15deg)',
          transition: 'opacity 500ms ease, transform 500ms cubic-bezier(.34,1.56,.64,1)',
          transitionDelay: `${index * 110 + 150}ms`,
        }}
      >
        {edu.icon === 'graduation' ? (
          <GraduationCap className="w-6 h-6 text-brand-400" />
        ) : (
          <ScrollText className="w-6 h-6 text-brand-400" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 pl-2">
        {/* Degree — char-by-char */}
        <h3 className="font-semibold text-gray-100 group-hover:text-white transition-colors leading-tight">
          {edu.degree.split('').map((ch, i) => (
            <span
              key={i}
              className="inline-block"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(10px)',
                transition: 'opacity 300ms ease, transform 300ms ease',
                transitionDelay: `${index * 110 + 200 + i * 15}ms`,
              }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </h3>

        <p
          className="text-brand-400 text-sm font-medium mt-0.5 transition-all duration-500"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateX(0)' : 'translateX(-8px)',
            transitionDelay: `${index * 110 + 300}ms`,
          }}
        >
          {edu.institution}
        </p>
        <p
          className="text-gray-600 text-xs mt-0.5 transition-all duration-500"
          style={{
            opacity: visible ? 1 : 0,
            transitionDelay: `${index * 110 + 360}ms`,
          }}
        >
          {edu.location}
        </p>
      </div>

      {/* Score & period */}
      <div className="flex sm:flex-col items-center sm:items-end gap-3 sm:gap-1.5 flex-shrink-0">
        <span
          className="text-xs font-mono text-gray-500 bg-gray-800/50 px-2.5 py-1 rounded-lg
                     transition-all duration-400"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(6px)',
            transitionDelay: `${index * 110 + 280}ms`,
          }}
        >
          {edu.period}
        </span>
        <ScoreReveal score={edu.score} visible={visible} highlight={highlight} />
      </div>
    </div>
  );
}

// ─── Cert card ────────────────────────────────────────────────────────────────
function CertCard({ cert, index }: { cert: (typeof CERTS)[number]; index: number }) {
  const { ref, visible } = useReveal(0.15);
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="card relative overflow-hidden group p-5 flex items-center gap-4
                 hover:border-brand-500/40 hover:-translate-y-0.5
                 hover:shadow-xl hover:shadow-brand-500/5
                 transition-all duration-300 cursor-default"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.96)',
        transition: 'opacity 500ms ease, transform 500ms cubic-bezier(.4,0,.2,1)',
        transitionDelay: `${index * 80}ms`,
      }}
    >
      <Glint accent />

      {/* Sweep line */}
      <div className="absolute top-0 left-0 right-0 h-px overflow-hidden pointer-events-none">
        <div
          style={{
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(31,164,108,0.5), transparent)',
            transform: visible ? 'translateX(0%)' : 'translateX(-100%)',
            transition: 'transform 900ms cubic-bezier(.4,0,.2,1)',
            transitionDelay: `${index * 80 + 150}ms`,
          }}
        />
      </div>

      {/* Award icon with orbit ring */}
      <div className="relative flex-shrink-0">
        {/* Orbit ring — animate via strokeDashoffset which IS animatable */}
        <svg
          width="48" height="48"
          className="absolute inset-0"
          style={{ transform: 'rotate(-90deg)' }}
        >
          <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(31,164,108,0.08)" strokeWidth="1.5" />
          <circle
            cx="24" cy="24" r="20"
            fill="none"
            stroke="#1fa46c"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="125.6"
            strokeDashoffset={visible ? 0 : 125.6}
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)',
              transitionDelay: `${index * 80 + 200}ms`,
            }}
          />
        </svg>
        <div
          className="w-12 h-12 flex items-center justify-center rounded-xl
                     bg-brand-500/10 group-hover:bg-brand-500/20 transition-all duration-300
                     group-hover:scale-105"
        >
          <div
            className="transition-transform duration-300"
            style={{ transform: hovered ? 'rotate(12deg) scale(1.1)' : 'rotate(0deg) scale(1)' }}
          >
            <IconAward className="w-5 h-5 text-brand-400" />
          </div>
        </div>
      </div>

      {/* Text */}
      <div>
        <p
          className="text-sm font-medium text-gray-200 leading-snug group-hover:text-white
                     transition-colors duration-300"
        >
          {cert.name}
        </p>
        <p className="text-xs text-gray-600 mt-1 flex items-center gap-1.5">
          <span
            className="w-1 h-1 rounded-full bg-brand-500/60 transition-all duration-300"
            style={{ transform: hovered ? 'scale(1.5)' : 'scale(1)' }}
          />
          Completed {cert.year}
        </p>
      </div>

      {/* Right checkmark — appears on hover */}
      <div
        className="ml-auto flex-shrink-0 transition-all duration-300"
        style={{ opacity: hovered ? 1 : 0, transform: hovered ? 'translateX(0) scale(1)' : 'translateX(6px) scale(0.8)' }}
      >
        <div className="w-6 h-6 rounded-full bg-brand-500/15 border border-brand-500/30 flex items-center justify-center">
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="#1fa46c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// ─── Section heading ──────────────────────────────────────────────────────────
function SectionHeading({ label, title }: { label: string; title: string }) {
  const { ref, visible } = useReveal(0.3);
  return (
    <div ref={ref} className="text-center mb-14">
      <p
        className="section-label justify-center transition-all duration-500"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <span className="w-8 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent inline-block" />
        {label}
      </p>
      <h2
        className="section-title transition-all duration-700"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(14px)',
          transitionDelay: '100ms',
        }}
      >
        {title}
      </h2>
      <div className="flex justify-center mt-2">
        <div
          className="h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent
                     transition-all duration-700"
          style={{ width: visible ? '100px' : '0px', transitionDelay: '300ms' }}
        />
      </div>
    </div>
  );
}

// ─── Certs sub-heading ────────────────────────────────────────────────────────
function CertsHeading() {
  const { ref, visible } = useReveal(0.3);
  return (
    <div ref={ref} className="text-center mb-8">
      <p
        className="section-label justify-center transition-all duration-500"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <span className="w-8 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent inline-block" />
        Certifications
      </p>
      <div className="flex justify-center mt-2">
        <div
          className="h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent
                     transition-all duration-700"
          style={{ width: visible ? '60px' : '0px', transitionDelay: '200ms' }}
        />
      </div>
    </div>
  );
}

// ─── Export ───────────────────────────────────────────────────────────────────
export default function Education() {
  return (
    <Section id="education" className="py-24 lg:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        <SectionHeading label="Education" title="Academic background" />

        <div className="space-y-4">
          {EDUCATION.map((edu, i) => (
            <EduCard key={edu.degree} edu={edu} index={i} highlight={i === 0} />
          ))}
        </div>

        {/* ── Certifications ── */}
        <div className="mt-16">
          <CertsHeading />
          <div className="grid sm:grid-cols-2 gap-4">
            {CERTS.map((c, i) => (
              <CertCard key={c.name} cert={c} index={i} />
            ))}
          </div>
        </div>

      </div>
    </Section>
  );
}