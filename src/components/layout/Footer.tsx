import { PERSON } from '../../data';
import { IconGitHub, IconLinkedIn, IconMail } from '../icons';
import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-brand-500/10 blur-[120px]" />
      </div>

      {/* Gradient Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-brand-500/60 to-transparent" />

      <div className="relative bg-gray-950/80 backdrop-blur-xl border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-10">

          <div className="flex flex-col md:flex-row items-center justify-between gap-8">

            {/* Left */}
            <div className="text-center md:text-left">
              <h3 className="text-lg font-bold tracking-wide">
                <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
                  Saideep Gopale
                </span>
              </h3>

              <p className="text-gray-400 text-sm mt-2">
                SOC Analyst • Investigating security events and strengthening response workflows
              </p>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3">
              {[
                {
                  href: PERSON.github,
                  icon: IconGitHub,
                  label: 'GitHub',
                },
                {
                  href: PERSON.linkedin,
                  icon: IconLinkedIn,
                  label: 'LinkedIn',
                },
                {
                  href: `mailto:${PERSON.email}`,
                  icon: IconMail,
                  label: 'Email',
                },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target={label !== 'Email' ? '_blank' : undefined}
                  rel={
                    label !== 'Email'
                      ? 'noopener noreferrer'
                      : undefined
                  }
                  aria-label={label}
                  className="
                    group
                    relative
                    p-3
                    rounded-2xl
                    border border-white/10
                    bg-white/5
                    text-gray-400
                    hover:text-white
                    hover:border-brand-500/50
                    hover:bg-brand-500/10
                    transition-all duration-300
                    hover:-translate-y-1
                    hover:shadow-lg hover:shadow-brand-500/20
                  "
                >
                  <Icon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                </a>
              ))}
            </div>
          </div>

          {/* Bottom Section */}
          <div className="mt-8 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Saideep Gopale. All rights
              reserved.
            </p>

            <p className="text-sm text-gray-500">
              Designed & Developed with{' '}
              <Heart className="inline-block w-3.5 h-3.5 text-red-500 animate-pulse" fill="currentColor" /> using
              React & Tailwind CSS
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}