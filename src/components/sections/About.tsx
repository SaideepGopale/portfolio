import { useEffect, useRef, useState } from 'react';
import { Award, Briefcase, GraduationCap, ShieldCheck } from 'lucide-react';
import { PERSON } from '../../data';
import { IconDownload } from '../icons';
import Section from '../ui/Section';

const STATS = [
  { label: 'Security Roles', value: 2,    suffix: '',  sub: 'SOC experience' },
  { label: 'Experience',     value: 1,    suffix: '+', sub: 'Year across roles' },
  { label: 'CGPA',           value: 7.79, suffix: '',  sub: 'B.Tech CSE', decimal: true },
  { label: 'Certifications', value: 2,    suffix: '',  sub: 'Cybersecurity training' },
];

// ─── Icons for each stat card ──────────────────────────────────────────────────
const STAT_ICONS = [Briefcase, ShieldCheck, GraduationCap, Award];

// ─── CountUp (unchanged logic) ────────────────────────────────────────────────
function CountUp({ to, decimal = false, suffix = '' }: { to: number; decimal?: boolean; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1600;
          const steps = 60;
          const increment = to / steps;
          let current = 0;
          const timer = setInterval(() => {
            current = Math.min(current + increment, to);
            setCount(parseFloat(current.toFixed(decimal ? 2 : 0)));
            if (current >= to) clearInterval(timer);
          }, duration / steps);
        }
      },
      { threshold: 0.5 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to, decimal]);

  return (
    <span ref={ref}>
      {decimal ? count.toFixed(2) : count}
      {suffix}
    </span>
  );
}

// ─── Animated skill bar ────────────────────────────────────────────────────────
function SkillBar({ label, pct, delay }: { label: string; pct: number; delay: number }) {
  const [width, setWidth] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          setTimeout(() => setWidth(pct), delay);
        }
      },
      { threshold: 0.4 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [pct, delay]);

  return (
    <div ref={ref} className="mb-3">
      <div className="flex justify-between text-xs text-gray-500 mb-1.5">
        <span className="text-gray-400 font-medium">{label}</span>
        <span className="text-brand-500/70 font-mono">{pct}%</span>
      </div>
      <div className="h-1 rounded-full bg-gray-800/80 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{
            width: `${width}%`,
            background: 'linear-gradient(90deg,#1fa46c,#34d399,#06b6d4)',
            transition: 'width 1.1s cubic-bezier(.22,1,.36,1)',
            boxShadow: width > 0 ? '0 0 8px rgba(31,164,108,.5)' : 'none',
          }}
        />
      </div>
    </div>
  );
}

const SKILLS = [
  { label: 'SOC Operations', pct: 86 },
  { label: 'Network & Log Analysis', pct: 82 },
  { label: 'Phishing Investigation', pct: 78 },
  { label: 'Incident Response Concepts', pct: 76 },
];

// ─── Section reveal hook ───────────────────────────────────────────────────────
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

export default function About() {
  const { ref: leftRef, visible: leftVisible } = useReveal();
  const { ref: rightRef, visible: rightVisible } = useReveal();

  return (
    <>
      <style>{`
        @keyframes slideLeft {
          from { opacity:0; transform:translateX(-32px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes slideRight {
          from { opacity:0; transform:translateX(32px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes cardPop {
          from { opacity:0; transform:translateY(20px) scale(.96); }
          to   { opacity:1; transform:translateY(0)   scale(1); }
        }
        @keyframes shimmer {
          0%   { background-position:-200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes labelSlide {
          from { opacity:0; transform:translateX(-10px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes glowDrift {
          0%,100%{ transform:translate(0,0)   scale(1); }
          33%    { transform:translate(8px,-6px) scale(1.05); }
          66%    { transform:translate(-5px,8px) scale(.97); }
        }
        @keyframes borderFlow {
          0%   { background-position:0% 50%; }
          50%  { background-position:100% 50%; }
          100% { background-position:0% 50%; }
        }
        @keyframes countGlow {
          0%,100%{ text-shadow: 0 0 0px rgba(31,164,108,0); }
          50%    { text-shadow: 0 0 18px rgba(31,164,108,.6); }
        }
        @keyframes iconBounce {
          0%,100%{ transform:translateY(0); }
          40%    { transform:translateY(-4px); }
          60%    { transform:translateY(-2px); }
        }
        @keyframes dotPulse {
          0%,100%{ opacity:.3; transform:scale(1); }
          50%    { opacity:.7; transform:scale(1.3); }
        }

        /* Slide-in for left/right panels */
        .reveal-left  { animation: slideLeft  .8s cubic-bezier(.22,1,.36,1) both; }
        .reveal-right { animation: slideRight .8s cubic-bezier(.22,1,.36,1) both; }

        /* Stat card pop with stagger */
        .stat-card-anim { animation: cardPop .65s cubic-bezier(.22,1,.36,1) both; }

        /* Gradient shimmer on headings */
        .gradient-text {
          background: linear-gradient(90deg,#1fa46c 0%,#34d399 40%,#06b6d4 70%,#1fa46c 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }

        /* CountUp glow finish */
        .count-glow { animation: countGlow 1s ease-out .2s; }

        /* Stat card hover glow border */
        .stat-card-border {
          position: absolute; inset: 0; border-radius: inherit;
          background: linear-gradient(90deg,#1fa46c,#34d399,#06b6d4,#1fa46c);
          background-size: 300% auto;
          opacity: 0;
          transition: opacity .3s;
          padding: 1px;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          animation: borderFlow 3s linear infinite paused;
        }
        .group:hover .stat-card-border {
          opacity: 1;
          animation-play-state: running;
        }

        /* Icon bounce on card hover */
        .group:hover .stat-icon { animation: iconBounce .5s ease; }

        /* Section label */
        .section-label-anim { animation: labelSlide .6s ease both; }

        /* Ambient drift */
        .glow-drift { animation: glowDrift 8s ease-in-out infinite; }

        /* Dot decoration */
        .dot-pulse { animation: dotPulse 2s ease-in-out infinite; }
      `}</style>

      <Section id="about" className="py-24 lg:py-32 relative overflow-hidden">

        {/* Ambient background glows */}
        <div className="glow-drift absolute -top-20 -left-20 w-80 h-80 bg-brand-500/4 rounded-full blur-[100px] pointer-events-none" />
        <div className="glow-drift absolute -bottom-20 -right-20 w-80 h-80 bg-cyan-500/4 rounded-full blur-[80px] pointer-events-none" style={{ animationDelay: '-4s' }} />

        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-14 items-center">

            {/* ── Left: Text content ── */}
            <div
              ref={leftRef}
              className={leftVisible ? 'reveal-left' : 'opacity-0'}
            >
              {/* Section label */}
              <p className="section-label section-label-anim flex items-center gap-2">
                <span className="w-8 h-px bg-gradient-to-r from-brand-400 to-transparent inline-block" />
                About Me
              </p>

              <h2 className="section-title mb-6">
                Building a stronger{' '}
                <span className="gradient-text">security mindset</span>
              </h2>

              <p className="text-gray-400 leading-relaxed mb-5 text-[15px]">
                I'm a cybersecurity professional focused on SOC operations, alert triage, log analysis,
                network traffic analysis, phishing investigation, and incident-handling concepts.
                I approach investigations with curiosity, structure, and careful documentation.
              </p>
              <p className="text-gray-500 leading-relaxed mb-6 text-[15px]">
                After completing a cybersecurity internship at Devcons Software Solutions, I received a
                PPO and now work as a Cybersecurity / SOC Analyst. I continue developing practical
                expertise in SIEM and Splunk concepts, Wireshark, Active Directory, MITRE ATT&CK, and
                NIST incident-response principles.
              </p>

              {/* Skill bars */}
              <div className="mb-8 p-4 rounded-xl bg-gray-900/40 border border-gray-800/60">
                {SKILLS.map((s, i) => (
                  <SkillBar key={s.label} label={s.label} pct={s.pct} delay={i * 120} />
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={PERSON.resume}
                  download
                  className="btn-primary group flex items-center gap-2
                             hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(31,164,108,.4)]
                             transition-all duration-300"
                >
                  <IconDownload className="w-4 h-4 group-hover:animate-bounce" />
                  Download Resume
                </a>
                <a
                  href="#contact"
                  className="btn-outline hover:-translate-y-0.5
                             hover:shadow-[0_0_14px_rgba(31,164,108,.15)]
                             transition-all duration-300"
                >
                  Get in Touch
                </a>
              </div>
            </div>

            {/* ── Right: Stats grid ── */}
            <div
              ref={rightRef}
              className={`grid grid-cols-2 gap-4 ${rightVisible ? 'reveal-right' : 'opacity-0'}`}
            >
              {STATS.map((s, i) => (
                <div
                  key={s.label}
                  className="stat-card-anim card card-glow p-6 group cursor-default relative overflow-hidden
                             hover:border-brand-500/40 hover:bg-gray-900/80
                             hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-500/10
                             transition-all duration-300"
                  style={{ animationDelay: `${i * 120}ms` }}
                >
                  {/* Animated border on hover */}
                  <div className="stat-card-border" />

                  {/* Corner ambient glow */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-brand-500/6 rounded-full blur-2xl
                                   opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  {/* Dot decoration */}
                  <div className="absolute bottom-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="dot-pulse w-1 h-1 rounded-full bg-brand-500/50"
                        style={{ animationDelay: `${d * 0.2}s` }}
                      />
                    ))}
                  </div>

                  {/* Icon */}
                  <div className="stat-icon text-xl mb-3 select-none leading-none text-brand-400">
                    {(() => {
                      const Icon = STAT_ICONS[i];
                      return <Icon className="w-5 h-5" />;
                    })()}
                  </div>

                  {/* Count */}
                  <div className="text-3xl font-extrabold gradient-text mb-1.5 tabular-nums count-glow">
                    <CountUp to={s.value} decimal={s.decimal} suffix={s.suffix} />
                  </div>

                  <div className="font-semibold text-gray-200 text-sm">{s.label}</div>
                  <div className="text-gray-600 text-xs mt-1">{s.sub}</div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </Section>
    </>
  );
}