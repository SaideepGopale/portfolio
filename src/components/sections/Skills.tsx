import { useEffect, useRef, useState } from 'react';
import { BrainCircuit, ClipboardList, Handshake, SearchCheck } from 'lucide-react';
import { SKILLS } from '../../data';
import { IconCode, IconWrench } from '../icons';
import Section from '../ui/Section';

const STRENGTHS = [
  { label: 'Security Investigation', icon: SearchCheck },
  { label: 'Analytical Problem Solving', icon: BrainCircuit },
  { label: 'Documentation', icon: ClipboardList },
  { label: 'Communication & Collaboration', icon: Handshake },
];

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

// ─── Count-up number ──────────────────────────────────────────────────────────
function CountUp({ target, visible, delay = 0 }: { target: number; visible: boolean; delay?: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!visible) return;
    const start = performance.now() + delay;
    const duration = 900;
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const t = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(ease * target));
      if (t < 1) requestAnimationFrame(tick);
    };
    const id = setTimeout(() => requestAnimationFrame(tick), delay);
    return () => clearTimeout(id);
  }, [visible, target, delay]);
  return <>{val}</>;
}

// ─── Radial SVG ring for card icon ───────────────────────────────────────────
function RadialRing({
  size = 52,
  strokeWidth = 2,
  progress,          // 0–1
  color,
  children,
}: {
  size?: number;
  strokeWidth?: number;
  progress: number;
  color: string;
  children: React.ReactNode;
}) {
  const r = (size - strokeWidth * 2) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * progress;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        className="absolute inset-0 -rotate-90"
        style={{ transition: 'stroke-dasharray 1.4s cubic-bezier(.4,0,.2,1)' }}
      >
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
          style={{ transition: 'stroke-dasharray 1.4s cubic-bezier(.4,0,.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

// ─── Wave-reveal skill tag ────────────────────────────────────────────────────
// Each tag animates via a clip-path "ink wash" from left to right,
// offset by a wave function so adjacent tags don't all start at once.
function SkillTag({
  label,
  index,
  total,
  visible,
  accent,
  baseDelay,
}: {
  label: string;
  index: number;
  total: number;
  visible: boolean;
  accent: 'brand' | 'cyan';
  baseDelay: number;
}) {
  // Wave offset: sinusoidal so tags cascade in a rolling wave, not uniform stagger
  const wave = Math.sin((index / total) * Math.PI) * 180;
  const delay = baseDelay + index * 48 + wave;

  const hoverClass = accent === 'cyan'
    ? 'hover:border-cyan-500/50 hover:text-cyan-200 hover:bg-cyan-500/[0.08]'
    : 'hover:border-brand-500/50 hover:text-gray-100 hover:bg-brand-500/[0.08]';

  return (
    <span
      className={`tag ${hoverClass} cursor-default select-none relative overflow-hidden
                  transition-colors duration-300`}
      style={{
        // Clip-path reveal: slides in from left like ink
        clipPath: visible ? 'inset(0% 0% 0% 0%)' : 'inset(0% 100% 0% 0%)',
        opacity: visible ? 1 : 0.3,
        transform: visible ? 'translateY(0)' : 'translateY(6px)',
        transition: `clip-path 380ms cubic-bezier(.4,0,.2,1), opacity 300ms ease, transform 300ms ease`,
        transitionDelay: `${delay}ms`,
      }}
    >
      {/* Shimmer sweep on reveal */}
      <span
        className="absolute inset-0 pointer-events-none"
        style={{
          background: accent === 'cyan'
            ? 'linear-gradient(90deg, transparent 0%, rgba(6,182,212,0.15) 50%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(31,164,108,0.15) 50%, transparent 100%)',
          transform: visible ? 'translateX(100%)' : 'translateX(-100%)',
          transition: `transform 600ms cubic-bezier(.4,0,.2,1) ${delay + 80}ms`,
        }}
      />
      {label}
    </span>
  );
}

// ─── Skill card ───────────────────────────────────────────────────────────────
function SkillCard({
  title, icon, skills, accent = 'brand', delay = 0,
}: {
  title: string;
  icon: React.ReactNode;
  skills: string[];
  accent?: 'brand' | 'cyan';
  delay?: number;
}) {
  const { ref, visible } = useReveal(0.2);
  const [hovered, setHovered] = useState(false);

  const ac = accent === 'cyan'
    ? {
        bg: 'bg-cyan-500/10',
        text: 'text-cyan-400',
        glow: 'rgba(6,182,212,',
        border: 'group-hover:border-cyan-500/30',
        ring: '#06b6d4',
        ringBg: 'rgba(6,182,212,0.15)',
      }
    : {
        bg: 'bg-brand-500/10',
        text: 'text-brand-400',
        glow: 'rgba(31,164,108,',
        border: 'group-hover:border-brand-500/30',
        ring: '#1fa46c',
        ringBg: 'rgba(31,164,108,0.15)',
      };

  // Progress ring fills to (skills.length / 20) capped at 1
  const ringProgress = visible ? Math.min(skills.length / 20, 1) : 0;

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`card card-top-line p-8 relative overflow-hidden group
                  ${ac.border} transition-all duration-500
                  ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      style={{ transitionDelay: `${delay}ms`, transitionDuration: '700ms' }}
    >
      {/* Top border sweep line */}
      <div
        className="absolute top-0 left-0 right-0 h-px pointer-events-none overflow-hidden"
      >
        <div
          className="h-full"
          style={{
            background: accent === 'cyan'
              ? 'linear-gradient(90deg, transparent, #06b6d4, transparent)'
              : 'linear-gradient(90deg, transparent, #1fa46c, #34d399, transparent)',
            transform: visible ? 'translateX(0%)' : 'translateX(-100%)',
            transition: 'transform 1.2s cubic-bezier(.4,0,.2,1)',
            transitionDelay: `${delay + 200}ms`,
          }}
        />
      </div>

      {/* Animated corner glow */}
      <div
        className={`absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl
                    -translate-y-1/2 translate-x-1/2 pointer-events-none transition-opacity duration-700`}
        style={{
          background: ac.ringBg,
          opacity: hovered ? 0.7 : 0,
        }}
      />

      {/* Grid lines */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-500"
        style={{
          backgroundImage: `linear-gradient(${ac.glow}0.04) 1px, transparent 1px),
                            linear-gradient(90deg, ${ac.glow}0.04) 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
          opacity: hovered ? 1 : 0,
        }}
      />

      {/* Card header */}
      <div className="flex items-center gap-3 mb-6 relative z-10">
        {/* Radial ring wrapping the icon */}
        <RadialRing size={48} strokeWidth={2} progress={ringProgress} color={ac.ring}>
          <div className={`${ac.text} transition-transform duration-300 ${hovered ? 'rotate-12 scale-110' : ''}`}>
            {icon}
          </div>
        </RadialRing>

        <div>
          <h3 className="font-semibold text-gray-100 text-lg leading-tight">{title}</h3>
          <p className={`text-xs font-mono ${ac.text} opacity-60 mt-0.5`}>
            <CountUp target={skills.length} visible={visible} delay={delay + 300} /> skills
          </p>
        </div>

        {/* Live pulse dot */}
        <div className="ml-auto flex items-center gap-1.5">
          <span
            className={`w-1.5 h-1.5 rounded-full ${accent === 'cyan' ? 'bg-cyan-400' : 'bg-brand-400'}
                        animate-pulse`}
          />
          <span className={`text-xs font-mono ${ac.text} opacity-40`}>active</span>
        </div>
      </div>

      {/* Tags — wave reveal */}
      <div className="flex flex-wrap gap-2.5 relative z-10">
        {skills.map((s, i) => (
          <SkillTag
            key={s}
            label={s}
            index={i}
            total={skills.length}
            visible={visible}
            accent={accent}
            baseDelay={delay + 100}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Strength pill with typing cursor entrance ────────────────────────────────
function StrengthPill({
  label,
  icon: Icon,
  index,
  visible,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  index: number;
  visible: boolean;
}) {
  const [typed, setTyped] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const startDelay = index * 120 + 200;
    const perChar = 38;
    let frame: ReturnType<typeof setTimeout>;

    const go = (i: number) => {
      if (i > label.length) { setDone(true); return; }
      setTyped(label.slice(0, i));
      frame = setTimeout(() => go(i + 1), perChar);
    };

    const initial = setTimeout(() => go(0), startDelay);
    return () => { clearTimeout(initial); clearTimeout(frame); };
  }, [visible, label, index]);

  return (
    <span
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-800/50
                 border border-gray-700/40 text-sm text-gray-400
                 hover:border-brand-500/30 hover:text-gray-300 hover:bg-gray-800
                 hover:-translate-y-1 hover:shadow-[0_0_14px_rgba(31,164,108,.12)]
                 transition-all duration-300 cursor-default select-none
                 ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      style={{
        transitionDelay: `${index * 80}ms`,
        transitionDuration: '400ms',
        minWidth: '180px',
      }}
    >
      <Icon className="w-4 h-4 text-brand-400 flex-shrink-0" />
      <span className="font-mono text-xs tracking-wide">
        {typed}
        {/* Blinking cursor while typing */}
        {!done && (
          <span
            className="inline-block w-0.5 h-3.5 bg-brand-400 ml-px align-middle"
            style={{ animation: 'blink .7s step-start infinite' }}
          />
        )}
      </span>
    </span>
  );
}

// ─── Section heading ──────────────────────────────────────────────────────────
function HeadingReveal() {
  const { ref, visible } = useReveal(0.3);

  return (
    <div ref={ref} className="text-center mb-14">
      <p
        className={`section-label justify-center transition-all duration-500
                    ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        <span className="w-8 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent inline-block" />
        Technical Skills
      </p>

      <h2
        className={`section-title transition-all duration-700
                    ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
        style={{ transitionDelay: '100ms' }}
      >
        Security toolkit
      </h2>

      {/* Animated underline rule */}
      <div className="flex items-center justify-center gap-3 mt-3">
        <div
          className="h-px bg-gradient-to-r from-transparent to-brand-500/40 transition-all duration-700"
          style={{ width: visible ? '64px' : '0px', transitionDelay: '300ms' }}
        />
        <p
          className={`text-gray-500 text-sm transition-all duration-500
                      ${visible ? 'opacity-100' : 'opacity-0'}`}
          style={{ transitionDelay: '250ms' }}
        >
          Concepts and tools I use to investigate, document, and respond to security events.
        </p>
        <div
          className="h-px bg-gradient-to-l from-transparent to-cyan-500/40 transition-all duration-700"
          style={{ width: visible ? '64px' : '0px', transitionDelay: '300ms' }}
        />
      </div>
    </div>
  );
}

// ─── Export ───────────────────────────────────────────────────────────────────
export default function Skills() {
  const { ref: strengthsRef, visible: strengthsVisible } = useReveal(0.3);

  return (
    <>
      <style>{`
        @keyframes blink {
          0%,100%{ opacity:1; }
          50%    { opacity:0; }
        }
        @keyframes glowDrift {
          0%,100%{ transform:translate(0,0)    scale(1); }
          50%    { transform:translate(10px,-8px) scale(1.06); }
        }
        @keyframes shimmer {
          0%   { background-position:-200% center; }
          100% { background-position: 200% center; }
        }
        .gradient-text {
          background: linear-gradient(90deg,#1fa46c 0%,#34d399 40%,#06b6d4 70%,#1fa46c 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
        .glow-drift-1 { animation: glowDrift  9s ease-in-out infinite; }
        .glow-drift-2 { animation: glowDrift 11s ease-in-out infinite reverse; }
      `}</style>

      <Section id="skills" className="py-24 lg:py-28 bg-gray-900/20 relative overflow-hidden">

        {/* Ambient glows */}
        <div className="glow-drift-1 absolute top-10 left-0 w-72 h-72 bg-brand-500/4 rounded-full blur-[100px] pointer-events-none" />
        <div className="glow-drift-2 absolute bottom-10 right-0 w-72 h-72 bg-cyan-500/4 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          <HeadingReveal />

          <div className="grid md:grid-cols-2 gap-6">
            <SkillCard
              title="Technical Skills"
              icon={<IconCode className="w-5 h-5" />}
              skills={SKILLS.technical}
              accent="brand"
              delay={0}
            />
            <SkillCard
              title="Tools & Platforms"
              icon={<IconWrench className="w-5 h-5" />}
              skills={SKILLS.tools}
              accent="cyan"
              delay={120}
            />
          </div>

          {/* Strengths row */}
          <div
            ref={strengthsRef}
            className={`mt-6 card p-6 relative overflow-hidden
                        transition-all duration-700
                        ${strengthsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
          >
            {/* Top accent sweep */}
            <div
              className="absolute top-0 left-0 right-0 h-px pointer-events-none overflow-hidden"
            >
              <div
                className="h-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(31,164,108,.3) 30%, rgba(6,182,212,.3) 70%, transparent)',
                  transform: strengthsVisible ? 'translateX(0%)' : 'translateX(-100%)',
                  transition: 'transform 1.4s cubic-bezier(.4,0,.2,1) 0.3s',
                }}
              />
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <span className="text-xs font-semibold uppercase tracking-widest text-gray-600 mr-2 font-mono">
                Strengths
              </span>
              {STRENGTHS.map((s, i) => (
                <StrengthPill
                  key={s.label}
                  label={s.label}
                  icon={s.icon}
                  index={i}
                  visible={strengthsVisible}
                />
              ))}
            </div>
          </div>

        </div>
      </Section>
    </>
  );
}