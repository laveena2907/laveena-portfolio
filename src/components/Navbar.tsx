import { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

const NAV_ITEMS = [
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (id: string) => void;
}

export function Navbar({ theme, onToggleTheme, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (id: string) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[var(--border-hairline)] bg-[var(--bg-glass)] backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        {/* Personal Identity with Portrait */}
        <button
          type="button"
          onClick={() => handleLink('hero')}
          className="flex shrink-0 items-center gap-3 text-left cursor-pointer group"
        >
          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] transition-transform duration-200 group-hover:scale-105">
            <img
              src={PORTFOLIO_DATA.identity.portraitSrc}
              alt="Laveena Gupta"
              className="h-full w-full object-cover object-[48%_68%] origin-[48%_66%] scale-[1.85]"
            />
          </span>
          <div className="leading-tight">
            <div className="whitespace-nowrap font-display text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
              {PORTFOLIO_DATA.identity.name}
            </div>
            <div className="whitespace-nowrap text-[11px] text-[var(--ink-muted)]">
              Jaipur, India
            </div>
          </div>
        </button>

        {/* Clean Human Nav Links */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLink(item.id)}
              className="relative whitespace-nowrap text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] cursor-pointer group py-1"
            >
              <span>{item.label}</span>
              <span className="absolute bottom-0 left-0 h-[1.5px] w-0 bg-[var(--accent-secondary)] transition-all duration-200 group-hover:w-full" />
            </button>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[var(--accent-brass)]" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          <a
            href={PORTFOLIO_DATA.contact.emailHref}
            className="hidden lg:inline-flex btn-tactile group whitespace-nowrap items-center gap-1.5 rounded-full bg-[var(--ink-primary)] px-4 py-1.5 text-xs font-medium text-[var(--bg-canvas)] hover:bg-[var(--accent-secondary)] hover:text-[var(--accent-ink)]"
          >
            <span>Email me</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2 text-[var(--ink-primary)] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]/95 px-5 pb-6 pt-2 backdrop-blur-lg">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className="py-2.5 text-left text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border-b border-[var(--border-hairline)] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <a
              href={PORTFOLIO_DATA.contact.emailHref}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-ink)]"
            >
              {PORTFOLIO_DATA.contact.email}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
