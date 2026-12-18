import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Check, Copy, Mail, Phone } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { HeroTerrainCanvas } from './three/HeroTerrainCanvas';

interface HeroSectionProps {
  theme: 'light' | 'dark';
  onNavigate: (id: string) => void;
}

export function HeroSection({ theme, onNavigate }: HeroSectionProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  const copyText = async (text: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard fallback
    }
  };

  useEffect(() => {
    const el = portraitRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    };

    const onLeave = () => {
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-[92vh] flex flex-col justify-between overflow-hidden border-b border-[var(--border-hairline)] pt-28 pb-12"
    >
      {/* Minimalist Three.js Contour-Ribbon Backdrop */}
      <HeroTerrainCanvas theme={theme} />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8 my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Personal Editorial Introduction */}
          <div className="lg:col-span-7 space-y-7">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="font-serif-editorial italic text-xl sm:text-2xl text-[var(--accent-secondary)]"
            >
              Hello, I&apos;m {PORTFOLIO_DATA.identity.name}.
            </motion.p>

            <h1 className="font-display text-[2.75rem] sm:text-[3.85rem] xl:text-[4.4rem] font-semibold leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="block"
                >
                  Full Stack Developer
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="block text-[var(--ink-secondary)] font-normal"
                >
                  &amp; B.Tech CSE student in Jaipur.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="max-w-xl text-base sm:text-[17px] leading-[1.7] text-[var(--ink-secondary)]"
            >
              {PORTFOLIO_DATA.identity.objective}
            </motion.p>

            {/* Conversational Actions */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="flex flex-wrap items-center gap-4 pt-1"
            >
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="btn-tactile group inline-flex items-center gap-2.5 rounded-full bg-[var(--accent-primary)] px-6 py-3 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-secondary)] cursor-pointer"
              >
                <span>See what I&apos;ve built</span>
                <ArrowDown className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={() => copyText(PORTFOLIO_DATA.contact.email, 'email')}
                className="inline-flex items-center gap-2 border-b border-[var(--border-strong)] pb-1 text-sm text-[var(--ink-primary)] transition-colors hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                <span>{PORTFOLIO_DATA.contact.email}</span>
                {copiedField === 'email' ? (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                ) : (
                  <Copy className="h-3 w-3 text-[var(--ink-muted)]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => copyText(PORTFOLIO_DATA.contact.phoneDisplay, 'phone')}
                className="inline-flex items-center gap-2 border-b border-transparent pb-1 text-sm text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <Phone className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>{PORTFOLIO_DATA.contact.phoneDisplay}</span>
                {copiedField === 'phone' && (
                  <Check className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                )}
              </button>
            </motion.div>
          </div>

          {/* Right: Editorial Photo Composition with Offset Paper Backdrop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div
              ref={portraitRef}
              className="relative w-full max-w-[320px] sm:max-w-[350px] transition-transform duration-200 ease-out"
            >
              {/* Soft tilted backing sheet for physical depth */}
              <div
                className="absolute inset-0 translate-x-3 translate-y-3 rotate-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
                aria-hidden="true"
              />

              <figure className="relative overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-lg">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={PORTFOLIO_DATA.identity.portraitSrc}
                    alt="Laveena Gupta"
                    className="h-full w-full object-cover object-[48%_74%] origin-[48%_74%] scale-[1.52] transition-transform duration-700 hover:scale-[1.57]"
                  />
                </div>
                <figcaption className="flex items-center justify-between border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-3 text-xs">
                  <span className="font-medium text-[var(--ink-primary)]">
                    SKIT Jaipur · Class of 2027
                  </span>
                  <span className="font-serif-editorial italic text-sm text-[var(--accent-secondary)]">
                    9.44 CGPA
                  </span>
                </figcaption>
              </figure>
            </div>
          </motion.div>
        </div>

        {/* Editorial Fact Strip (Open hairline columns instead of generic boxed cards) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.36 }}
          className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-[var(--border-hairline)] pt-7"
        >
          {PORTFOLIO_DATA.quickFacts.map((fact) => (
            <div key={fact.label} className="space-y-1">
              <div className="font-serif-editorial text-3xl sm:text-4xl font-normal tracking-tight text-[var(--ink-primary)]">
                {fact.value}
              </div>
              <div className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-snug">
                {fact.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
