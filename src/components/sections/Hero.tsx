import { useEffect, useRef, useState } from 'react';
import { PERSON } from '../../data';
import {
  IconGitHub,
  IconLinkedIn,
  IconMail,
  IconPhone,
  IconPin,
} from '../icons';

// ─── Typewriter hook (unchanged) ──────────────────────────────────────────────
function useTypewriter(words: string[], speed = 80, pause = 2200) {
  const [display, setDisplay] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIdx];
    const timeout = setTimeout(
      () => {
        if (!deleting) {
          setDisplay(current.slice(0, charIdx + 1));
          if (charIdx + 1 === current.length) {
            setTimeout(() => setDeleting(true), pause);
          } else {
            setCharIdx((c) => c + 1);
          }
        } else {
          setDisplay(current.slice(0, charIdx - 1));
          if (charIdx - 1 === 0) {
            setDeleting(false);
            setWordIdx((w) => (w + 1) % words.length);
            setCharIdx(0);
          } else {
            setCharIdx((c) => c - 1);
          }
        }
      },
      deleting ? speed / 2 : speed,
    );
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);

  return display;
}

// ─── Glitch wrapper (drops in over the existing gradient-text span) ───────────
function GlitchText({ children, text }: { children: React.ReactNode; text: string }) {
  const [on, setOn] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const loop = () => {
      t.current = setTimeout(() => {
        setOn(true);
        setTimeout(() => { setOn(false); loop(); }, 180);
      }, 3800 + Math.random() * 1400);
    };
    loop();
    return () => clearTimeout(t.current);
  }, []);

  return (
    <span className={`gradient-text relative inline-block${on ? ' glitch-on' : ''}`} data-text={text}>
      {children}
    </span>
  );
}

// ─── Live particle mesh (sits behind everything) ───────────────────────────────
function ParticleMesh() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    type P = { x: number; y: number; vx: number; vy: number; a: number; r: number; life: number; max: number };
    const N = 50;
    const mk = (): P => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28, a: 0, r: Math.random() * 1.3 + .3, life: 0, max: 200 + Math.random() * 300 });
    const pts: P[] = Array.from({ length: N }, () => { const p = mk(); p.life = Math.random() * p.max; return p; });
    let raf: number;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pts) {
        if (++p.life > p.max) { Object.assign(p, mk()); continue; }
        const t = p.life / p.max;
        p.a = t < .2 ? t / .2 : t > .8 ? (1 - t) / .2 : 1;
        p.x += p.vx; p.y += p.vy;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(31,164,108,${p.a * .45})`; ctx.fill();
      }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.hypot(dx, dy);
        if (d < 110) {
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(31,164,108,${(1 - d / 110) * .09 * Math.min(pts[i].a, pts[j].a)})`;
          ctx.lineWidth = .5; ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
}

// ─── Orbit badges (unchanged array) ──────────────────────────────────────────
const ORBIT_BADGES = ['SIEM', 'Wireshark', 'MITRE ATT&CK', 'NIST', 'Active Directory', 'Phishing'];

export default function Hero() {
  const role = useTypewriter(['SOC Analyst', 'Cybersecurity Analyst', 'Security Investigator']);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <>
      {/* ── All new keyframes injected here, nothing else changes ── */}
      <style>{`
        /* Entrance */
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(22px); }
          to   { opacity:1; transform:translateY(0); }
        }

        /* Avatar float */
        @keyframes avatarFloat {
          0%,100% { transform:translateY(0px); }
          50%      { transform:translateY(-11px); }
        }

        /* Ring animations */
        @keyframes spinCW  { to { transform:rotate( 360deg); } }
        @keyframes spinCCW { to { transform:rotate(-360deg); } }
        @keyframes ringBreath {
          0%,100% { opacity:.45; transform:scale(1); }
          50%      { opacity:1;   transform:scale(1.06); }
        }

        /* Online dot ripple */
        @keyframes ripple {
          0%   { box-shadow:0 0 0 0   rgba(31,164,108,.85); }
          70%  { box-shadow:0 0 0 9px rgba(31,164,108,0);   }
          100% { box-shadow:0 0 0 0   rgba(31,164,108,0);   }
        }

        /* Scanline sweep */
        @keyframes scanline {
          from { transform:translateY(-4px); opacity:0; }
          4%   { opacity:1; }
          96%  { opacity:1; }
          to   { transform:translateY(100vh); opacity:0; }
        }

        /* Gradient shimmer on name */
        @keyframes shimmer {
          0%   { background-position:-200% center; }
          100% { background-position: 200% center; }
        }

        /* Glitch layers */
        @keyframes g1 {
          0%,100%{ clip-path:inset(0 0 93% 0);  transform:translate(-3px,0); }
          40%    { clip-path:inset(28% 0 50% 0); transform:translate( 3px,0); }
          70%    { clip-path:inset(62% 0 18% 0); transform:translate(-2px,0); }
        }
        @keyframes g2 {
          0%,100%{ clip-path:inset(74% 0 4% 0);  transform:translate( 3px,0); }
          40%    { clip-path:inset(38% 0 42% 0);  transform:translate(-3px,0); }
          70%    { clip-path:inset(8%  0 80% 0);  transform:translate( 2px,0); }
        }

        /* Cursor blink – hard step, real terminal feel */
        @keyframes blink {
          0%,49%  { opacity:1; }
          50%,100%{ opacity:0; }
        }

        /* Glow orb pulse */
        @keyframes glowPulse {
          0%,100%{ opacity:.55; transform:scale(1);    }
          50%    { opacity:1;   transform:scale(1.07); }
        }

        /* Orbit (uses CSS vars --sd and --r) */
        @keyframes orbitCW {
          from{ transform:rotate(var(--sd)) translateX(var(--r)) rotate(calc(-1*var(--sd))); }
          to  { transform:rotate(calc(var(--sd)+360deg)) translateX(var(--r)) rotate(calc(-1*(var(--sd)+360deg))); }
        }
        @keyframes orbitCCW {
          from{ transform:rotate(var(--sd)) translateX(var(--r)) rotate(calc(-1*var(--sd))); }
          to  { transform:rotate(calc(var(--sd)-360deg)) translateX(var(--r)) rotate(calc(-1*(var(--sd)-360deg))); }
        }

        /* Primary button shimmer sweep */
        @keyframes btnShimmer {
          0%  { background-position:200% center; }
          100%{ background-position:-200% center; }
        }

        /* Chip stagger pop-in */
        @keyframes chipIn {
          from{ opacity:0; transform:translateY(7px) scale(.93); }
          to  { opacity:1; transform:translateY(0)   scale(1);   }
        }

        /* ── Applied classes ── */

        /* Entrance stagger — replaces original animate-fade-up + delay-* */
        .afu { animation: fadeUp .75s cubic-bezier(.22,1,.36,1) both; }
        .afu-0{ animation-delay:.05s; }
        .afu-1{ animation-delay:.17s; }
        .afu-2{ animation-delay:.30s; }
        .afu-3{ animation-delay:.44s; }
        .afu-4{ animation-delay:.58s; }
        .afu-5{ animation-delay:.72s; }
        .afu-6{ animation-delay:.86s; }

        /* Avatar */
        .avatar-wrap  { animation: avatarFloat 6s ease-in-out infinite; }
        .ring-cw      { animation: spinCW   14s linear infinite; }
        .ring-ccw     { animation: spinCCW   9s linear infinite; }
        .ring-breath  { animation: ringBreath 3.5s ease-in-out infinite; }
        .dot-ripple   { animation: ripple 2s ease-out infinite;
                        box-shadow: 0 0 8px rgba(31,164,108,.8); }

        /* Glow orb */
        .glow-orb     { animation: glowPulse 4s ease-in-out infinite; }

        /* Scanline */
        .scanline {
          position:absolute; left:0; right:0; height:1.5px; pointer-events:none;
          background:linear-gradient(90deg,transparent,rgba(31,164,108,.07) 30%,rgba(31,164,108,.07) 70%,transparent);
          animation: scanline 10s linear infinite;
        }

        /* Gradient shimmer on name */
        .gradient-text {
          background: linear-gradient(90deg,#1fa46c 0%,#34d399 40%,#06b6d4 70%,#1fa46c 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }

        /* Glitch pseudo layers */
        .glitch-on::before,
        .glitch-on::after {
          content: attr(data-text);
          position: absolute; inset: 0;
          -webkit-background-clip: text; background-clip: text;
        }
        .glitch-on::before {
          background: #22d3ee; -webkit-text-fill-color: transparent;
          animation: g1 .18s steps(2) forwards; left: 2px;
        }
        .glitch-on::after {
          background: #f43f5e; -webkit-text-fill-color: transparent;
          animation: g2 .18s steps(2) forwards; left: -2px;
        }

        /* Cursor */
        .cursor-blink {
          display:inline-block; width:2px; height:1.1em;
          background:#1fa46c; margin-left:2px; vertical-align:middle;
          animation: blink 1s step-end infinite;
        }

        /* Orbit badge */
        .orbit-badge {
          position:absolute; left:50%; top:50%;
          white-space:nowrap; font-size:10px; font-family:monospace;
          color:rgba(31,164,108,.52);
        }

        /* Primary button – gradient sweep on hover */
        .btn-primary {
          background: linear-gradient(90deg,#1fa46c,#34d399,#06b6d4,#1fa46c);
          background-size: 250% auto;
          transition: background-position .45s ease, box-shadow .3s ease, transform .2s ease;
        }
        .btn-primary:hover {
          background-position: 100%;
          box-shadow: 0 0 28px rgba(31,164,108,.5), 0 0 8px rgba(6,182,212,.3);
          transform: translateY(-2px);
        }

        /* Outline buttons lift */
        .btn-outline {
          transition: all .25s ease;
        }
        .btn-outline:hover {
          transform: translateY(-2px);
          box-shadow: 0 0 16px rgba(31,164,108,.18);
        }

        /* Info chip hover lift + pop-in */
        .info-chip {
          transition: border-color .2s, color .2s, transform .2s;
        }
        .info-chip:hover { transform: translateY(-2px); }
      `}</style>

      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* ── Layered background (unchanged) ── */}
        <div className="absolute inset-0 bg-gray-950" />
        <div className="absolute inset-0 bg-grid opacity-40" />

        {/* NEW: particle mesh underneath everything */}
        <ParticleMesh />

        {/* NEW: scanline sweep */}
        <div className="scanline" aria-hidden="true" />

        {/* Glow orbs — kept, now also animated via .glow-orb */}
        <div className="glow-orb absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-brand-500/8 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/6 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-brand-500/5 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">

          {/* ── Orbit badges — same markup, upgraded to proper CSS-var orbit ── */}
          <div className="hidden lg:block absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none z-0 opacity-30">
            {ORBIT_BADGES.map((badge, i) => (
              <span
                key={badge}
                className="orbit-badge"
                style={{
                  ['--sd' as string]: `${i * 60}deg`,
                  ['--r' as string]:  `${210 + i * 20}px`,
                  animation: `${i % 2 === 0 ? 'orbitCW' : 'orbitCCW'} ${15 + i * 2.5}s linear infinite`,
                  animationDelay: `${-i * 2.3}s`,
                }}
              >
                {badge}
              </span>
            ))}
          </div>

          {/* ── Avatar — same markup, new animation classes ── */}
          <div className="afu afu-0 mb-8 relative z-10">
            <div className="relative inline-block avatar-wrap">
              {/* Outer ring — now spins CW */}
              <div className="ring-cw absolute -inset-3 rounded-full border border-brand-500/20 pointer-events-none" />
              {/* NEW: second inner ring spins CCW */}
              <div className="ring-ccw absolute -inset-5 rounded-full border border-dashed border-brand-500/10 pointer-events-none" />
              {/* Pulsing glow — now uses ring-breath */}
              <div className="ring-breath absolute -inset-2 rounded-full bg-gradient-to-br from-brand-400/30 to-cyan-400/20 blur-lg pointer-events-none" />
              {/* Inner gradient border (unchanged) */}
              <div className="absolute -inset-0.5 rounded-full bg-gradient-to-br from-brand-400 to-cyan-400 opacity-80" />
              {/* Photo (unchanged) */}
              <div className="relative w-28 h-28 lg:w-36 lg:h-36 rounded-full overflow-hidden border-2 border-gray-900">
                {imageFailed ? (
                  <div
                    className="w-full h-full flex items-center justify-center bg-gray-800 text-3xl font-bold text-brand-400"
                    role="img"
                    aria-label="Saideep Gopale"
                  >
                    SG
                  </div>
                ) : (
                  <img
                    src="/profile.jpg"
                    alt="Saideep Gopale"
                    className="w-full h-full object-cover"
                    style={{ objectPosition: 'center 32%' }}
                    onError={() => setImageFailed(true)}
                  />
                )}
              </div>
              {/* Online dot — now ripple pulse */}
              <span className="dot-ripple absolute bottom-1 right-1 w-4 h-4 bg-brand-500 rounded-full border-2 border-gray-950" />
            </div>
          </div>

          {/* ── Status badge (unchanged markup) ── */}
          <div className="afu afu-1 mb-4 relative z-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-brand-400 text-xs font-semibold tracking-wider uppercase backdrop-blur-sm">
              {/* Upgraded: double-ring ping instead of plain pulse dot */}
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-400" />
              </span>
              Open to Opportunities
            </span>
          </div>

          {/* ── Name — wrapped in GlitchText, gradient-text class kept ── */}
          <h1 className="afu afu-2 relative z-10 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-3">
            <span className="text-gray-100">Hi, I'm </span>
            <GlitchText text="Saideep">Saideep</GlitchText>
            <br />
            <span className="text-gray-100">Gopale</span>
          </h1>

          {/* ── Typewriter — cursor upgraded to step blink ── */}
          <div className="afu afu-3 relative z-10 min-h-8 flex items-center justify-center mb-4">
            <p className="text-lg sm:text-xl text-gray-300 font-light">
              <span className="text-brand-400 font-medium">{role}</span>
              <span className="cursor-blink" />
            </p>
          </div>

          {/* ── Tagline (unchanged) ── */}
          <p className="afu afu-4 relative z-10 max-w-xl mx-auto text-gray-500 leading-relaxed mb-8 text-sm sm:text-base">
            {PERSON.tagline}
          </p>

          {/* ── Info chips — added info-chip class + stagger pop-in ── */}
          <div className="afu afu-5 relative z-10 flex flex-wrap justify-center items-center gap-2.5 mb-10">
            {[
              { icon: IconPin,   label: 'Pune, India' },
              { icon: IconMail,  label: PERSON.email },
              { icon: IconPhone, label: PERSON.phone },
            ].map(({ icon: Icon, label }, i) => (
              <span
                key={label}
                className="info-chip flex items-center gap-1.5 text-xs text-gray-500 px-3 py-1.5
                           bg-gray-900/60 rounded-xl border border-gray-800/80
                           backdrop-blur-sm hover:border-brand-500/30 hover:text-gray-400"
                style={{ animation: `chipIn .5s cubic-bezier(.22,1,.36,1) ${.75 + i * .1}s both` }}
              >
                <Icon className="w-3.5 h-3.5 text-brand-400 flex-shrink-0" />
                {label}
              </span>
            ))}
          </div>

          {/* ── CTA buttons — btn-primary now has shimmer; btn-outline gets lift ── */}
          <div className="afu afu-6 relative z-10 flex flex-wrap justify-center gap-3">
            <a href="#experience" className="btn-primary px-7 py-3 text-sm font-semibold rounded-xl text-white">
              View Experience
            </a>
            <a
              href={PERSON.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline px-6 py-3 text-sm flex items-center gap-2"
            >
              <IconGitHub className="w-4 h-4" /> GitHub
            </a>
            <a
              href={PERSON.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline px-6 py-3 text-sm flex items-center gap-2"
            >
              <IconLinkedIn className="w-4 h-4" /> LinkedIn
            </a>
          </div>

          {/* ── Scroll indicator (unchanged) ── */}
          <a
            href="#about"
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2
                       text-gray-600 hover:text-brand-400 transition-all duration-300 group"
            aria-label="Scroll down"
          >
            <span className="text-[10px] uppercase tracking-widest font-medium group-hover:text-brand-400 transition-colors">
              scroll
            </span>
            <span className="w-5 h-8 rounded-full border border-gray-700 group-hover:border-brand-500/50 flex items-start justify-center pt-1.5 transition-all">
              <span className="w-1 h-1.5 rounded-full bg-gray-600 group-hover:bg-brand-400 animate-bounce transition-colors" />
            </span>
          </a>
        </div>
      </section>
    </>
  );
}