import { useEffect, useRef, useState, useCallback } from 'react';
import { PROJECTS } from '../../data';
import Section from '../ui/Section';

/* ─────────────────────────────────────────────
   Magnetic spotlight hook
   Tracks mouse position within a card and
   exposes a CSS-friendly spotlight center.
───────────────────────────────────────────── */
function useSpotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [active, setActive] = useState(false);

  const onMove = useCallback((e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseenter', () => setActive(true));
    el.addEventListener('mouseleave', () => setActive(false));
    return () => {
      el.removeEventListener('mousemove', onMove);
    };
  }, [onMove]);

  return { ref, pos, active };
}

/* ─────────────────────────────────────────────
   Animated char-by-char title
───────────────────────────────────────────── */
function AnimatedTitle({
  text,
  visible,
  delay = 0,
}: {
  text: string;
  visible: boolean;
  delay?: number;
}) {
  return (
    <span className="inline-flex flex-wrap" aria-label={text}>
      {text.split('').map((char, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="inline-block transition-all duration-500 ease-out"
          style={{
            transitionDelay: visible ? `${delay + i * 28}ms` : '0ms',
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0) skewX(0deg)' : 'translateY(18px) skewX(-6deg)',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Floating orbit tag — unique hover micro-anim
───────────────────────────────────────────── */
function OrbitTag({
  label,
  angle,
  radius,
  visible,
  delay,
}: {
  label: string;
  angle: number;
  radius: number;
  visible: boolean;
  delay: number;
}) {
  const rad = (angle * Math.PI) / 180;
  const x = Math.cos(rad) * radius;
  const y = Math.sin(rad) * radius;

  return (
    <span
      className="absolute pointer-events-none select-none text-xs font-mono font-semibold
                 px-2.5 py-1 rounded-full border border-brand-500/40 bg-gray-950/80
                 text-brand-300 backdrop-blur-sm whitespace-nowrap z-10
                 transition-all duration-500 ease-out"
      style={{
        left: '50%',
        top: '50%',
        transform: visible
          ? `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1)`
          : `translate(-50%, -50%) scale(0)`,
        opacity: visible ? 1 : 0,
        transitionDelay: `${delay}ms`,
      }}
    >
      {label}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Connector line between project cards
───────────────────────────────────────────── */
function ConnectorLine({ visible }: { visible: boolean }) {
  return (
    <div className="flex flex-col items-center py-2 select-none" aria-hidden="true">
      <div
        className="w-px bg-gradient-to-b from-brand-500/60 via-cyan-500/30 to-transparent
                   transition-all duration-1000 ease-out"
        style={{ height: visible ? '56px' : '0px' }}
      />
      <div
        className="w-1.5 h-1.5 rounded-full bg-brand-400 ring-4 ring-brand-500/10
                   transition-all duration-500 ease-out"
        style={{
          opacity: visible ? 1 : 0,
          transitionDelay: '400ms',
          transform: visible ? 'scale(1)' : 'scale(0)',
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   Project card
───────────────────────────────────────────── */
function ProjectCard({
  project,
  index,
}: {
  project: (typeof PROJECTS)[number];
  index: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [imgHovered, setImgHovered] = useState(false);
  const { ref: spotRef, pos, active: spotActive } = useSpotlight();
  const even = index % 2 === 0;

  /* Intersection observer for card-level scroll reveal */
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.12 },
    );
    if (cardRef.current) obs.observe(cardRef.current);
    return () => obs.disconnect();
  }, []);

  /* Distribute tech tags around a circle on hover */
  const techOrbitAngles = project.tech.map((_, i) => {
    const spread = Math.min(180, project.tech.length * 36);
    const start = even ? -90 : -90;
    return start + (i / Math.max(project.tech.length - 1, 1)) * spread;
  });

  return (
    <div
      ref={cardRef}
      className={`grid lg:grid-cols-2 gap-8 lg:gap-14 items-center
                  transition-all duration-700 ease-out will-change-transform`}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? 'translateY(0) rotateX(0deg)'
          : `translateY(48px) rotateX(4deg)`,
        transitionDelay: `${index * 80}ms`,
      }}
    >
      {/* ── Image panel ── */}
      <div
        ref={spotRef as React.RefObject<HTMLDivElement>}
        className={`relative ${!even ? 'lg:order-2' : ''}`}
        onMouseEnter={() => setImgHovered(true)}
        onMouseLeave={() => setImgHovered(false)}
      >
        {/* Spotlight layer */}
        <div
          className="absolute inset-0 rounded-2xl z-10 pointer-events-none transition-opacity duration-300"
          style={{
            opacity: spotActive ? 1 : 0,
            background: `radial-gradient(280px circle at ${pos.x}% ${pos.y}%,
              rgba(99,102,241,0.12) 0%,
              rgba(6,182,212,0.06) 40%,
              transparent 70%)`,
          }}
        />

        {/* Card border glow on spotlight */}
        <div
          className="absolute -inset-px rounded-2xl z-0 transition-opacity duration-500 pointer-events-none"
          style={{
            opacity: spotActive ? 1 : 0,
            background: `radial-gradient(400px circle at ${pos.x}% ${pos.y}%,
              rgba(99,102,241,0.25), transparent 60%)`,
          }}
        />

        {/* Image container */}
        <div
          className="relative rounded-2xl overflow-hidden border border-gray-800/80
                     transition-all duration-500 aspect-video"
          style={{
            borderColor: spotActive ? 'rgba(99,102,241,0.35)' : undefined,
            boxShadow: spotActive
              ? '0 0 0 1px rgba(99,102,241,0.15), 0 24px 64px rgba(0,0,0,0.4)'
              : '0 8px 32px rgba(0,0,0,0.25)',
          }}
        >
          <img
            src={project.image}
            alt={project.name}
            className="w-full h-full object-cover transition-transform duration-700"
            style={{ transform: imgHovered ? 'scale(1.06)' : 'scale(1)' }}
            loading="lazy"
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/10 to-transparent" />

          {/* Scanline flicker effect — subtle texture */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)',
              mixBlendMode: 'multiply',
            }}
          />

          {/* Browser chrome dots */}
          <div className="absolute top-3 left-3 flex gap-1.5 z-20">
            {['bg-red-400/70', 'bg-yellow-400/70', 'bg-green-400/70'].map((c) => (
              <span key={c} className={`w-2 h-2 rounded-full ${c}`} />
            ))}
          </div>

          {/* Highlight badge — slides up on hover */}
          <div
            className="absolute bottom-4 left-4 right-4 flex items-end justify-between
                       transition-all duration-500 ease-out z-20"
            style={{
              transform: imgHovered ? 'translateY(0)' : 'translateY(6px)',
              opacity: imgHovered ? 1 : 0.7,
            }}
          >
            <span
              className="text-xs font-mono text-brand-300 bg-gray-950/90 backdrop-blur-md
                         px-3 py-1.5 rounded-lg border border-brand-500/30"
            >
              {project.highlight}
            </span>
          </div>
        </div>

        {/* Orbiting tech tags — unique element */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          {project.tech.slice(0, 5).map((t, i) => (
            <OrbitTag
              key={t}
              label={t}
              angle={techOrbitAngles[i]}
              radius={even ? -160 : 160}
              visible={imgHovered}
              delay={i * 50}
            />
          ))}
        </div>
      </div>

      {/* ── Content panel ── */}
      <div className={`${!even ? 'lg:order-1' : ''} space-y-5`}>
        {/* Eyebrow */}
        <div
          className="flex items-center gap-2 transition-all duration-600"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateX(0)' : 'translateX(-12px)',
            transitionDelay: `${index * 80 + 200}ms`,
          }}
        >
          <span
            className="h-px bg-gradient-to-r from-brand-400 to-cyan-400 transition-all duration-700"
            style={{
              width: visible ? '32px' : '0px',
              transitionDelay: `${index * 80 + 300}ms`,
            }}
          />
          <span className="text-brand-400 text-xs font-semibold uppercase tracking-widest">
            Featured Project
          </span>
        </div>

        {/* Title — char-by-char reveal */}
        <h3 className="text-2xl lg:text-3xl font-bold text-gray-100 leading-tight">
          <AnimatedTitle text={project.name} visible={visible} delay={index * 80 + 250} />
        </h3>

        {/* Subtitle with underline draw */}
        <div className="relative inline-block">
          <p
            className="text-brand-400 text-sm font-semibold tracking-wide transition-all duration-500"
            style={{
              opacity: visible ? 1 : 0,
              transitionDelay: `${index * 80 + 420}ms`,
            }}
          >
            {project.subtitle}
          </p>
          <span
            className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-brand-500/60 to-transparent
                       transition-all duration-700 ease-out"
            style={{
              width: visible ? '100%' : '0%',
              transitionDelay: `${index * 80 + 520}ms`,
            }}
          />
        </div>

        {/* Description */}
        <p
          className="text-gray-400 leading-relaxed text-[15px] transition-all duration-600"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(8px)',
            transitionDelay: `${index * 80 + 380}ms`,
          }}
        >
          {project.description}
        </p>

        {/* Tech tags — staggered reveal, no orbiting here */}
        <div className="flex flex-wrap gap-2">
          {project.tech.map((t, i) => (
            <span
              key={t}
              className="tag transition-all duration-400 ease-out cursor-default
                         hover:border-brand-500/50 hover:text-brand-300 hover:bg-brand-500/10"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0) scale(1)' : 'translateY(6px) scale(0.92)',
                transitionDelay: `${index * 80 + 500 + i * 45}ms`,
              }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Section header with animated number ticker
───────────────────────────────────────────── */
function SectionHeader({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setVisible(true);
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="text-center mb-20">
      <p className="section-label justify-center">
        <span className="w-8 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent inline-block" />
        Projects
      </p>

      <div className="relative inline-block">
        <h2 className="section-title">
          <AnimatedTitle text="What I've built" visible={visible} delay={100} />
        </h2>
        {/* Decorative bracket */}
        <span
          className="absolute -left-6 top-0 text-3xl font-thin text-brand-500/30 select-none
                     transition-all duration-700"
          style={{ opacity: visible ? 1 : 0, transitionDelay: '600ms' }}
          aria-hidden="true"
        >
          {'{'}
        </span>
        <span
          className="absolute -right-6 top-0 text-3xl font-thin text-brand-500/30 select-none
                     transition-all duration-700"
          style={{ opacity: visible ? 1 : 0, transitionDelay: '700ms' }}
          aria-hidden="true"
        >
          {'}'}
        </span>
      </div>

      <p
        className="text-gray-500 text-sm mt-4 transition-all duration-600"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(8px)',
          transitionDelay: '400ms',
        }}
      >
        {count} projects that showcase full-stack capabilities.
      </p>

      {/* Animated count badge */}
      <div
        className="inline-flex items-center gap-1.5 mt-4 px-3 py-1 rounded-full
                   border border-brand-500/20 bg-brand-500/5 transition-all duration-700"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1)' : 'scale(0.85)',
          transitionDelay: '500ms',
        }}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
        <span className="text-brand-400 text-xs font-mono font-medium">
          {count} featured
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Export
───────────────────────────────────────────── */
export default function Projects() {
  return (
    <Section id="projects" className="py-24 lg:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <SectionHeader count={PROJECTS.length} />

        <div className="flex flex-col">
          {PROJECTS.map((p, i) => (
            <div key={p.name}>
              <ProjectCard project={p} index={i} />
              {i < PROJECTS.length - 1 && (
                <ConnectorLine visible={true} />
              )}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}