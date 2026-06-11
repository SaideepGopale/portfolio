import { useEffect, useRef, useState, useCallback } from 'react';
import { EXPERIENCE } from '../../data';
import { IconBriefcase } from '../icons';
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

// ─── Elapsed time — parses start from a period string like "Jan 2023 – Present" ──
function useElapsed(period: string | undefined, active: boolean) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    if (!active || !period) return;
    // Extract the first month/year token e.g. "Jan 2023"
    const match = period.match(/([A-Za-z]+\.?\s+\d{4})/);
    if (!match) return;
    const start = new Date(match[1]);
    if (isNaN(start.getTime())) return;
    const calc = () => {
      const now = new Date();
      const months =
        (now.getFullYear() - start.getFullYear()) * 12 +
        (now.getMonth() - start.getMonth());
      const y = Math.floor(months / 12);
      const m = months % 12;
      const parts: string[] = [];
      if (y > 0) parts.push(`${y}y`);
      if (m > 0) parts.push(`${m}mo`);
      setLabel(parts.join(' ') || '< 1 mo');
    };
    calc();
    const id = setInterval(calc, 60_000);
    return () => clearInterval(id);
  }, [period, active]);
  return label;
}

// ─── Magnetic tilt card ───────────────────────────────────────────────────────
function TiltCard({
  children,
  className = '',
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [inside, setInside] = useState(false);

  const onMove = useCallback((e: MouseEvent) => {
    const el = ref.current;
    if (!el || disabled) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;   // –0.5 … 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: ny * -6, y: nx * 6 });                 // max ±3° tilt
  }, [disabled]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseenter', () => setInside(true));
    el.addEventListener('mouseleave', () => { setInside(false); setTilt({ x: 0, y: 0 }); });
    return () => el.removeEventListener('mousemove', onMove);
  }, [onMove]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: inside && !disabled
          ? `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(4px)`
          : 'perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
        transition: inside ? 'transform 80ms linear' : 'transform 500ms cubic-bezier(.4,0,.2,1)',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
}

// ─── Glint spotlight that follows mouse within card ───────────────────────────
function Glint({ accent }: { accent: boolean }) {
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
        background: `radial-gradient(220px circle at ${pos.x}% ${pos.y}%,
          ${accent ? 'rgba(31,164,108,0.10)' : 'rgba(255,255,255,0.04)'} 0%,
          transparent 70%)`,
      }}
    />
  );
}

// ─── Animated tag ─────────────────────────────────────────────────────────────
function Tag({ label, index, visible, delay }: { label: string; index: number; visible: boolean; delay: number }) {
  return (
    <span
      className="tag hover:border-brand-500/50 hover:text-brand-200 hover:bg-brand-500/[0.08]
                 transition-all duration-300 cursor-default"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(6px) scale(0.9)',
        transition: 'opacity 300ms ease, transform 300ms ease',
        transitionDelay: `${delay + index * 40}ms`,
      }}
    >
      {label}
    </span>
  );
}

// ─── Experience card ──────────────────────────────────────────────────────────
function ExperienceCard({
  exp,
  index,
  isLast,
}: {
  exp: (typeof EXPERIENCE)[number];
  index: number;
  isLast: boolean;
}) {
  const { ref, visible } = useReveal(0.18);
  const elapsed = useElapsed(exp.period, !!exp.current);
  const [descVisible, setDescVisible] = useState(false);

  // Stagger description reveal slightly after card appears
  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => setDescVisible(true), index * 150 + 380);
      return () => clearTimeout(t);
    }
  }, [visible, index]);

  return (
    <div
      ref={ref}
      className="relative pl-14"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateX(0) translateY(0)' : 'translateX(-20px) translateY(12px)',
        transition: 'opacity 600ms ease, transform 600ms cubic-bezier(.4,0,.2,1)',
        transitionDelay: `${index * 130}ms`,
      }}
    >
      {/* ── Timeline node ── */}
      <div className="absolute left-[22px] top-8 -translate-x-1/2 flex flex-col items-center">
        {/* Outer ring pulse — only on current role */}
        {exp.current && (
          <span
            className="absolute w-8 h-8 rounded-full border border-brand-500/30 animate-ping"
            style={{ animationDuration: '2.5s' }}
          />
        )}
        {/* Dot */}
        <div
          className={`w-4 h-4 rounded-full border-2 z-10 transition-all duration-500
                      ${exp.current
                        ? 'bg-brand-500 border-brand-300 shadow-[0_0_0_4px_rgba(31,164,108,0.15),0_0_20px_rgba(31,164,108,0.45)]'
                        : 'bg-gray-800 border-gray-600 group-hover:border-gray-500'
                      }`}
          style={{
            transform: visible ? 'scale(1)' : 'scale(0)',
            transitionDelay: `${index * 130 + 220}ms`,
          }}
        />

        {/* Connector to next card — animated fill */}
        {!isLast && (
          <div className="mt-1 w-px overflow-hidden" style={{ height: '100%', minHeight: '48px' }}>
            <div
              className="w-full bg-gradient-to-b from-brand-500/50 to-transparent"
              style={{
                height: visible ? '100%' : '0%',
                transition: 'height 800ms cubic-bezier(.4,0,.2,1)',
                transitionDelay: `${index * 130 + 400}ms`,
              }}
            />
          </div>
        )}
      </div>

      {/* ── Card ── */}
      <TiltCard disabled={!exp.current}>
        <div
          className={`card relative overflow-hidden group
                      transition-all duration-300
                      hover:border-brand-500/40 hover:shadow-xl hover:shadow-brand-500/5
                      hover:-translate-y-0.5`}
        >
          <Glint accent={!!exp.current} />

          {/* Left accent bar — slides in on reveal */}
          <div
            className={`absolute left-0 top-4 bottom-4 w-0.5 rounded-full
                        ${exp.current ? 'bg-gradient-to-b from-brand-400 to-brand-600' : 'bg-gray-700/60'}`}
            style={{
              transform: visible ? 'scaleY(1)' : 'scaleY(0)',
              transformOrigin: 'top',
              transition: 'transform 600ms cubic-bezier(.4,0,.2,1)',
              transitionDelay: `${index * 130 + 300}ms`,
            }}
          />

          <div className="p-6 pl-7">
            {/* Header row */}
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div className="flex items-start gap-3">
                {/* Icon box */}
                <div
                  className={`p-2.5 rounded-xl transition-all duration-300
                              ${exp.current
                                ? 'bg-brand-500/15 group-hover:bg-brand-500/25'
                                : 'bg-gray-800/60 group-hover:bg-gray-700/60'
                              }
                              group-hover:scale-105 group-hover:rotate-3`}
                >
                  <IconBriefcase
                    className={`w-4 h-4 transition-colors duration-300
                                ${exp.current ? 'text-brand-400' : 'text-gray-500 group-hover:text-gray-400'}`}
                  />
                </div>

                <div>
                  {/* Role — characters slide up */}
                  <h3 className="font-semibold text-gray-100 group-hover:text-white transition-colors leading-tight">
                    {exp.role.split('').map((ch, i) => (
                      <span
                        key={i}
                        className="inline-block"
                        style={{
                          opacity: visible ? 1 : 0,
                          transform: visible ? 'translateY(0)' : 'translateY(10px)',
                          transition: 'opacity 300ms ease, transform 300ms ease',
                          transitionDelay: `${index * 130 + 160 + i * 18}ms`,
                        }}
                      >
                        {ch === ' ' ? '\u00A0' : ch}
                      </span>
                    ))}
                  </h3>
                  <p className="text-brand-400 text-sm font-medium mt-0.5">{exp.company}</p>
                  <p className="text-gray-600 text-xs mt-0.5">{exp.location}</p>
                </div>
              </div>

              {/* Period + badge */}
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <span className="text-xs text-gray-500 font-mono bg-gray-800/50 px-2.5 py-1 rounded-lg">
                  {exp.period}
                </span>
                {exp.current && elapsed && (
                  <span
                    className="text-xs font-mono bg-brand-500/10 text-brand-400 px-2.5 py-0.5
                               rounded-full border border-brand-500/20 flex items-center gap-1.5"
                    style={{ opacity: visible ? 1 : 0, transition: 'opacity 400ms ease 600ms' }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                    {elapsed} in role
                  </span>
                )}
                {exp.current && !elapsed && (
                  <span
                    className="text-xs bg-brand-500/15 text-brand-400 px-2.5 py-0.5
                               rounded-full border border-brand-500/25 flex items-center gap-1"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                    Current
                  </span>
                )}
              </div>
            </div>

            {/* Description — line by line reveal */}
            <p
              className="text-gray-400 text-sm leading-relaxed mb-4"
              style={{
                opacity: descVisible ? 1 : 0,
                transform: descVisible ? 'translateY(0)' : 'translateY(8px)',
                transition: 'opacity 500ms ease, transform 500ms ease',
              }}
            >
              {exp.description}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {exp.tags.map((t, i) => (
                <Tag
                  key={t}
                  label={t}
                  index={i}
                  visible={visible}
                  delay={index * 130 + 450}
                />
              ))}
            </div>
          </div>
        </div>
      </TiltCard>
    </div>
  );
}

// ─── Section heading ──────────────────────────────────────────────────────────
function HeadingReveal() {
  const { ref, visible } = useReveal(0.3);
  return (
    <div ref={ref} className="text-center mb-14">
      <p
        className="section-label justify-center transition-all duration-500"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <span className="w-8 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent inline-block" />
        Experience
      </p>
      <h2
        className="section-title transition-all duration-700"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(16px)',
          transitionDelay: '100ms',
        }}
      >
        Work history
      </h2>
      {/* Drawn underline */}
      <div className="flex justify-center mt-2">
        <div
          className="h-px bg-gradient-to-r from-transparent via-brand-500/40 to-transparent transition-all duration-700"
          style={{ width: visible ? '120px' : '0px', transitionDelay: '300ms' }}
        />
      </div>
    </div>
  );
}

// ─── Export ───────────────────────────────────────────────────────────────────
export default function Experience() {
  return (
    <Section id="experience" className="py-24 lg:py-28 bg-gray-900/20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <HeadingReveal />
        <div className="relative space-y-6">
          {EXPERIENCE.map((exp, i) => (
            <ExperienceCard
              key={exp.role}
              exp={exp}
              index={i}
              isLast={i === EXPERIENCE.length - 1}
            />
          ))}
        </div>
      </div>
    </Section>
  );
}