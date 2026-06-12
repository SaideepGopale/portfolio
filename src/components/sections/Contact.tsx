import { useEffect, useRef, useState, useCallback } from 'react';
import emailjs from '@emailjs/browser';
import { PERSON } from '../../data';
import { IconGitHub, IconLinkedIn, IconMail, IconPhone, IconPin } from '../icons';
import Section from '../ui/Section';

// ─── EmailJS config ───────────────────────────────────────────────────────────
// Replace these with your actual values from https://www.emailjs.com/
const EMAILJS_SERVICE_ID  = 'service_4v85u96';
const EMAILJS_TEMPLATE_ID = 'template_2nj4575';
const EMAILJS_PUBLIC_KEY  = '2dZlcN7MDGx5EWFry';

type FormState = { name: string; email: string; message: string };
type Status = 'idle' | 'sending' | 'done' | 'error';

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

// ─── Mouse-tracking glint ─────────────────────────────────────────────────────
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

// ─── Animated input field wrapper ─────────────────────────────────────────────
function Field({
  label,
  visible,
  delay,
  children,
}: {
  label: string;
  visible: boolean;
  delay: number;
  children: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div
      className="group/field relative"
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(12px)',
        transition: 'opacity 500ms ease, transform 500ms ease',
        transitionDelay: `${delay}ms`,
      }}
    >
      <label
        className="block text-xs font-medium mb-2 transition-colors duration-300"
        style={{ color: focused ? '#1fa46c' : 'rgb(75,85,99)' }}
      >
        {label}
      </label>

      {/* Animated border line */}
      <div className="relative">
        {children}
        <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden rounded-b-lg pointer-events-none">
          <div
            className="h-full"
            style={{
              background: 'linear-gradient(90deg, transparent, #1fa46c, #34d399, transparent)',
              transform: focused ? 'translateX(0%)' : 'translateX(-100%)',
              transition: 'transform 400ms cubic-bezier(.4,0,.2,1)',
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Contact info card ────────────────────────────────────────────────────────
function ContactItem({
  icon: Icon,
  label,
  value,
  href,
  index,
  visible,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  href: string | undefined;
  index: number;
  visible: boolean;
}) {
  return (
    <div
      className="card relative overflow-hidden group p-5 flex items-center gap-4
                 hover:border-brand-500/40 hover:-translate-y-0.5
                 hover:shadow-lg hover:shadow-brand-500/5
                 transition-all duration-300"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateX(0)' : 'translateX(-20px)',
        transition: 'opacity 500ms ease, transform 500ms cubic-bezier(.4,0,.2,1)',
        transitionDelay: `${index * 100}ms`,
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
            transition: 'transform 800ms cubic-bezier(.4,0,.2,1)',
            transitionDelay: `${index * 100 + 150}ms`,
          }}
        />
      </div>

      {/* Left bar */}
      <div
        className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full bg-gradient-to-b from-brand-400 to-brand-600"
        style={{
          transform: visible ? 'scaleY(1)' : 'scaleY(0)',
          transformOrigin: 'top',
          transition: 'transform 500ms cubic-bezier(.4,0,.2,1)',
          transitionDelay: `${index * 100 + 200}ms`,
        }}
      />

      <div className="p-2.5 bg-brand-500/10 rounded-xl group-hover:bg-brand-500/20
                      group-hover:scale-110 group-hover:rotate-3
                      transition-all duration-300 flex-shrink-0">
        <Icon className="w-5 h-5 text-brand-400" />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-600 mb-0.5 uppercase tracking-wide font-mono">{label}</p>
        {href ? (
          <a
            href={href}
            className="text-sm text-gray-300 hover:text-brand-400 transition-colors truncate block"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm text-gray-300">{value}</p>
        )}
      </div>
    </div>
  );
}

// ─── Social button ────────────────────────────────────────────────────────────
function SocialBtn({
  href,
  icon: Icon,
  label,
  visible,
  delay,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  visible: boolean;
  delay: number;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex-1 btn-outline justify-center py-3 gap-2 relative overflow-hidden group"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(10px) scale(0.95)',
        transition: 'opacity 400ms ease, transform 400ms ease',
        transitionDelay: `${delay}ms`,
      }}
    >
      {/* Fill sweep on hover */}
      <div
        className="absolute inset-0 bg-brand-500/10 transition-transform duration-300 origin-left"
        style={{ transform: 'scaleX(0)' }}
      />
      <span className="relative flex items-center gap-2 z-10">
        <Icon className="w-4 h-4" />
        {label}
      </span>
    </a>
  );
}

// ─── Animated checkmark ───────────────────────────────────────────────────────
function CheckAnim() {
  const [draw, setDraw] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDraw(true), 200); return () => clearTimeout(t); }, []);

  return (
    <svg className="w-8 h-8 text-brand-400" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 12.75l6 6 9-13.5"
        strokeDasharray="30"
        strokeDashoffset={draw ? 0 : 30}
        style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(.4,0,.2,1)' }}
      />
    </svg>
  );
}

// ─── Success state ────────────────────────────────────────────────────────────
function SuccessState({ onReset }: { onReset: () => void }) {
  return (
    <div className="text-center py-12">
      <div className="relative inline-flex mb-6">
        {/* Expanding ring */}
        <span className="absolute inset-0 rounded-full border-2 border-brand-500/30 animate-ping" style={{ animationDuration: '1.5s' }} />
        <span className="absolute inset-0 rounded-full border border-brand-500/15 animate-ping" style={{ animationDuration: '2s', animationDelay: '0.3s' }} />
        <div
          className="w-16 h-16 bg-brand-500/15 rounded-full flex items-center justify-center relative z-10"
          style={{ animation: 'scaleIn 400ms cubic-bezier(.34,1.56,.64,1)' }}
        >
          <CheckAnim />
        </div>
      </div>

      <h3
        className="text-xl font-bold text-gray-100 mb-2"
        style={{ animation: 'fadeUp 400ms ease 300ms both' }}
      >
        Message sent!
      </h3>
      <p
        className="text-gray-500 text-sm mb-6"
        style={{ animation: 'fadeUp 400ms ease 400ms both' }}
      >
        Thanks for reaching out — I'll get back to you shortly.
      </p>
      <button
        onClick={onReset}
        className="btn-outline"
        style={{ animation: 'fadeUp 400ms ease 500ms both' }}
      >
        Send another
      </button>
    </div>
  );
}

// ─── Char-by-char heading ─────────────────────────────────────────────────────
function AnimTitle({ text, visible, delay = 0 }: { text: string; visible: boolean; delay?: number }) {
  return (
    <>
      {text.split('').map((ch, i) => (
        <span
          key={i}
          className="inline-block"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 300ms ease, transform 300ms ease',
            transitionDelay: `${delay + i * 22}ms`,
          }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function Contact() {
  const [form, setForm] = useState<FormState>({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<Status>('idle');
  const { ref: sectionRef, visible } = useReveal(0.1);
  const formCardRef = useRef<HTMLDivElement>(null);
  const [cardPos, setCardPos] = useState({ x: 50, y: 50 });
  const [cardHover, setCardHover] = useState(false);

  // Spotlight on the form card
  const onFormMove = useCallback((e: MouseEvent) => {
    const el = formCardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setCardPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }, []);

  useEffect(() => {
    const el = formCardRef.current;
    if (!el) return;
    el.addEventListener('mousemove', onFormMove);
    el.addEventListener('mouseenter', () => setCardHover(true));
    el.addEventListener('mouseleave', () => setCardHover(false));
    return () => el.removeEventListener('mousemove', onFormMove);
  }, [onFormMove]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    try {
      // Email sent to you
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name:  form.name,
          from_email: form.email,
          message:    form.message,
          to_name:    'Saideep',
          reply_to:   form.email,
        },
        EMAILJS_PUBLIC_KEY,
      );

      // Auto reply sent to visitor
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        'template_6n8ra04',
        {
          from_name:  form.name,
          from_email: form.email,
        },
        EMAILJS_PUBLIC_KEY,
      );

      setStatus('done');
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      console.error('EmailJS error:', err);
      setStatus('error');
    }
  };

  const contactItems = [
    { icon: IconMail,  label: 'Email',    value: PERSON.email,    href: `mailto:${PERSON.email}` },
    { icon: IconPhone, label: 'Phone',    value: PERSON.phone,    href: `tel:${PERSON.phone}` },
    { icon: IconPin,   label: 'Location', value: PERSON.location, href: undefined },
  ] as const;

  return (
    <>
      <style>{`
        @keyframes scaleIn {
          from { transform: scale(0.5); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
      `}</style>

      <Section id="contact" className="py-24 lg:py-32 bg-gray-900/20 relative overflow-hidden">

        {/* Ambient drifting glows */}
        <div
          className="absolute top-0 left-1/4 w-80 h-80 rounded-full blur-[120px] pointer-events-none"
          style={{ background: 'rgba(31,164,108,0.04)', animation: 'glowDrift 10s ease-in-out infinite' }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full blur-[120px] pointer-events-none"
          style={{ background: 'rgba(6,182,212,0.03)', animation: 'glowDrift 13s ease-in-out infinite reverse' }}
        />

        <div ref={sectionRef} className="max-w-5xl mx-auto px-4 sm:px-6">

          {/* Heading */}
          <div className="text-center mb-14">
            <p
              className="section-label justify-center transition-all duration-500"
              style={{ opacity: visible ? 1 : 0 }}
            >
              <span className="w-8 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent inline-block" />
              Contact
            </p>

            <h2 className="section-title">
              <AnimTitle text="Let's work together" visible={visible} delay={100} />
            </h2>

            {/* Drawn underline */}
            <div className="flex justify-center mt-1 mb-3">
              <div
                className="h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent transition-all duration-700"
                style={{ width: visible ? '160px' : '0px', transitionDelay: '500ms' }}
              />
            </div>

            <p
              className="text-gray-500 mt-2 max-w-md mx-auto text-sm transition-all duration-500"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(8px)',
                transitionDelay: '350ms',
              }}
            >
              Have a project in mind or looking for a dedicated developer? I'd love to hear from you.
            </p>
          </div>

          <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">

            {/* ── Contact info ── */}
            <div className="lg:col-span-2 space-y-4">
              {contactItems.map(({ icon, label, value, href }, i) => (
                <ContactItem
                  key={label}
                  icon={icon}
                  label={label}
                  value={value}
                  href={href}
                  index={i}
                  visible={visible}
                />
              ))}

              <div
                className="flex gap-3 pt-1"
                style={{
                  opacity: visible ? 1 : 0,
                  transition: 'opacity 400ms ease',
                  transitionDelay: '400ms',
                }}
              >
                <SocialBtn href={PERSON.github}   icon={IconGitHub}   label="GitHub"   visible={visible} delay={420} />
                <SocialBtn href={PERSON.linkedin} icon={IconLinkedIn} label="LinkedIn" visible={visible} delay={500} />
              </div>
            </div>

            {/* ── Contact form ── */}
            <div
              className="lg:col-span-3"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(24px)',
                transition: 'opacity 600ms ease, transform 600ms cubic-bezier(.4,0,.2,1)',
                transitionDelay: '200ms',
              }}
            >
              <div
                ref={formCardRef}
                className="card p-8 relative overflow-hidden transition-all duration-300
                           hover:border-brand-500/20"
              >
                {/* Cursor-tracking spotlight */}
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                  style={{
                    opacity: cardHover ? 1 : 0,
                    background: `radial-gradient(320px circle at ${cardPos.x}% ${cardPos.y}%,
                      rgba(31,164,108,0.07) 0%, transparent 70%)`,
                  }}
                />

                {/* Top sweep on reveal */}
                <div className="absolute top-0 left-0 right-0 h-px overflow-hidden pointer-events-none">
                  <div
                    style={{
                      height: '100%',
                      background: 'linear-gradient(90deg, transparent, #1fa46c, #34d399, #06b6d4, transparent)',
                      transform: visible ? 'translateX(0%)' : 'translateX(-100%)',
                      transition: 'transform 1.2s cubic-bezier(.4,0,.2,1)',
                      transitionDelay: '300ms',
                    }}
                  />
                </div>

                {/* Ambient glow corner */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />

                {status === 'done' ? (
                  <SuccessState onReset={() => setStatus('idle')} />
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Field label="Name" visible={visible} delay={350}>
                        <input
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder="Your name"
                          className="input-field"
                        />
                      </Field>
                      <Field label="Email" visible={visible} delay={420}>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="your@email.com"
                          className="input-field"
                        />
                      </Field>
                    </div>

                    <Field label="Message" visible={visible} delay={490}>
                      <textarea
                        required
                        rows={5}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Tell me about your project or opportunity..."
                        className="input-field resize-none"
                      />
                    </Field>

                    {/* Char counter */}
                    <div
                      className="flex justify-end -mt-3 transition-all duration-300"
                      style={{ opacity: form.message.length > 0 ? 1 : 0 }}
                    >
                      <span className={`text-xs font-mono tabular-nums transition-colors duration-300
                                        ${form.message.length > 400 ? 'text-amber-500' : 'text-gray-600'}`}>
                        {form.message.length} chars
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="w-full btn-primary justify-center py-3.5 text-sm font-semibold
                                 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group"
                      style={{
                        opacity: visible ? 1 : 0,
                        transform: visible ? 'translateY(0)' : 'translateY(8px)',
                        transition: 'opacity 400ms ease, transform 400ms ease',
                        transitionDelay: '560ms',
                      }}
                    >
                      {/* Shimmer sweep on hover */}
                      <div
                        className="absolute inset-0 bg-white/10 -skew-x-12 transition-transform duration-500
                                   -translate-x-full group-hover:translate-x-full pointer-events-none"
                      />
                      {status === 'sending' ? (
                        <span className="flex items-center gap-2 relative z-10">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2 relative z-10">
                          <IconMail className="w-4 h-4" />
                          Send Message
                        </span>
                      )}
                    </button>

                    {/* Error message */}
                    {status === 'error' && (
                      <p className="text-center text-sm text-red-400 mt-2">
                        Something went wrong. Please try again or email me directly.
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>

          </div>
        </div>
      </Section>
    </>
  );
}