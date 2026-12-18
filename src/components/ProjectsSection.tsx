import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  BedDouble,
  Calendar,
  Check,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { IrisKnn3DCanvas } from './three/IrisKnn3DCanvas';

interface Ticket {
  id: string;
  title: string;
  category: 'Network' | 'Auth' | 'Hardware';
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved';
}

const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'SHD-104',
    title: 'VPN Gateway Timeout on Lab Subnet',
    category: 'Network',
    priority: 'High',
    status: 'In Progress',
  },
  {
    id: 'SHD-105',
    title: 'Reset SSO Credentials for New Intern',
    category: 'Auth',
    priority: 'Medium',
    status: 'Open',
  },
  {
    id: 'SHD-106',
    title: 'Replace Thermal Paste on Build Server',
    category: 'Hardware',
    priority: 'Low',
    status: 'Resolved',
  },
];

function SmartHelpDeskSandbox() {
  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS);
  const [filter, setFilter] = useState<'All' | Ticket['status']>('All');
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Ticket['priority']>('High');

  const cycleStatus = (id: string) => {
    const order: Ticket['status'][] = ['Open', 'In Progress', 'Resolved'];
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const next = order[(order.indexOf(t.status) + 1) % order.length];
        return { ...t, status: next };
      })
    );
  };

  const addTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const nextNum = 107 + tickets.length;
    setTickets((prev) => [
      {
        id: `SHD-${nextNum}`,
        title: trimmed,
        category: 'Network',
        priority: newPriority,
        status: 'Open',
      },
      ...prev,
    ]);
    setNewTitle('');
  };

  const visible = filter === 'All' ? tickets : tickets.filter((t) => t.status === filter);

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
        <span className="text-xs font-medium text-[var(--ink-secondary)]">
          Try the ticket queue (click a status pill to update it)
        </span>
        <div className="flex gap-1">
          {(['All', 'Open', 'In Progress', 'Resolved'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                filter === st
                  ? 'bg-[var(--accent-secondary)] text-[var(--accent-ink)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={addTicket} className="flex flex-wrap sm:flex-nowrap gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Raise a test ticket (e.g. API 502 on staging)..."
          className="flex-1 min-w-[180px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-secondary)] focus:outline-none"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value as Ticket['priority'])}
          className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono-tech text-[11px] text-[var(--ink-primary)] focus:outline-none"
          aria-label="Ticket priority"
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button
          type="submit"
          className="btn-tactile inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-secondary)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Raise
        </button>
      </form>

      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {visible.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-tech text-[10px] font-semibold text-[var(--accent-secondary)]">
                  {t.id}
                </span>
                <span className="truncate text-xs font-medium text-[var(--ink-primary)]">
                  {t.title}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                {t.category} · Priority: {t.priority}
              </div>
            </div>
            <button
              type="button"
              onClick={() => cycleStatus(t.id)}
              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                t.status === 'Resolved'
                  ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border border-[var(--accent-primary)]/40'
                  : t.status === 'In Progress'
                  ? 'bg-[var(--accent-brass)]/15 text-[var(--accent-brass)] border border-[var(--accent-brass)]/40'
                  : 'bg-[var(--accent-secondary)]/15 text-[var(--accent-secondary)] border border-[var(--accent-secondary)]/40'
              }`}
            >
              {t.status === 'Resolved' ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : t.status === 'In Progress' ? (
                <Clock className="h-3 w-3" />
              ) : (
                <AlertCircle className="h-3 w-3" />
              )}
              {t.status}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function HotelBookingSandbox() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [room, setRoom] = useState('Deluxe Courtyard Suite');
  const [nights, setNights] = useState(2);

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
        <span className="text-xs font-medium text-[var(--ink-secondary)]">
          3-step booking flow demo (30% fewer steps)
        </span>
        <div className="flex items-center gap-1.5 font-mono-tech text-[10px]">
          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`h-6 w-6 rounded-full transition-colors cursor-pointer ${
                step === s
                  ? 'bg-[var(--accent-secondary)] text-[var(--accent-ink)] font-semibold'
                  : step > s
                  ? 'bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]'
                  : 'border border-[var(--border-hairline)] text-[var(--ink-muted)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
            <BedDouble className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
            <span>Step 1 · Choose a room</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {['Deluxe Courtyard Suite', 'Heritage King Room'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoom(r)}
                className={`rounded-xl border p-3 text-left text-xs transition-colors cursor-pointer ${
                  room === r
                    ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/10 text-[var(--ink-primary)] font-medium'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                }`}
              >
                <div>{r}</div>
                <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">MySQL room record</div>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="btn-tactile w-full rounded-full bg-[var(--accent-primary)] py-2.5 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-secondary)] cursor-pointer"
          >
            Continue to dates →
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
            <span>
              Step 2 · Length of stay ({nights} night{nights > 1 ? 's' : ''})
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            value={nights}
            onChange={(e) => setNights(Number(e.target.value))}
            className="w-full accent-[var(--accent-secondary)] cursor-pointer"
            aria-label="Number of nights"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-2 text-xs text-[var(--ink-secondary)] cursor-pointer"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="btn-tactile flex-1 rounded-full bg-[var(--accent-primary)] py-2 text-xs font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-secondary)] cursor-pointer"
            >
              Confirm booking →
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 p-4">
          <div className="flex items-center gap-2 font-display text-sm font-semibold text-[var(--ink-primary)]">
            <Check className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>Reservation confirmed in 3 steps</span>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            Room: {room} · Stay: {nights} night{nights > 1 ? 's' : ''}
          </p>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent-secondary)] cursor-pointer"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

export function ProjectsSection({ theme }: { theme: 'light' | 'dark' }) {
  const [smartHelpDesk, irisKnn, hotelBooking] = PORTFOLIO_DATA.projects;

  return (
    <section id="projects" className="border-b border-[var(--border-hairline)] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-16 max-w-2xl space-y-2">
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Things I&apos;ve built
          </h2>
          <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
            Three projects from 2024 to 2026—each paired with a live interactive demo or 3D
            visualization you can try right on the page.
          </p>
        </div>

        <div className="space-y-24">
          {/* PROJECT 1: SmartHelpDesk (5 / 7 Split — Text Left, Live Ticket Queue Right) */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-t border-[var(--border-hairline)] pt-12"
          >
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-serif-editorial italic text-2xl text-[var(--accent-secondary)]">
                  01
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  {smartHelpDesk.year} · {smartHelpDesk.outcome}
                </span>
              </div>

              <div>
                <h3 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
                  {smartHelpDesk.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[var(--accent-primary)]">
                  {smartHelpDesk.subtitle}
                </p>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                {smartHelpDesk.summary}
              </p>

              <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
                {smartHelpDesk.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-secondary)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {smartHelpDesk.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <SmartHelpDeskSandbox />
            </div>
          </motion.article>

          {/* PROJECT 2: Iris Flower Classification (Flipped 7 / 5 Split — 3D KNN Left, Story Right) */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-t border-[var(--border-hairline)] pt-12"
          >
            <div className="lg:col-span-7 order-2 lg:order-1">
              <IrisKnn3DCanvas theme={theme} />
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-serif-editorial italic text-2xl text-[var(--accent-secondary)]">
                  02
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  {irisKnn.year} · {irisKnn.outcome}
                </span>
              </div>

              <div>
                <h3 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
                  {irisKnn.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[var(--accent-primary)]">
                  {irisKnn.subtitle}
                </p>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                {irisKnn.summary}
              </p>

              <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
                {irisKnn.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-secondary)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {irisKnn.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)]"
                  >
                    {tech}
                  </span>
                ))}
                {irisKnn.secondaryStack?.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/10 px-2.5 py-1 font-mono-tech text-[11px] text-[var(--accent-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>

          {/* PROJECT 3: Hotel Booking Website (6 / 6 Editorial Split) */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border-t border-[var(--border-hairline)] pt-12"
          >
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-baseline gap-3">
                <span className="font-serif-editorial italic text-2xl text-[var(--accent-secondary)]">
                  03
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  {hotelBooking.year} · {hotelBooking.outcome}
                </span>
              </div>

              <div>
                <h3 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
                  {hotelBooking.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[var(--accent-primary)]">
                  {hotelBooking.subtitle}
                </p>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                {hotelBooking.summary}
              </p>

              <ul className="space-y-2 text-sm text-[var(--ink-secondary)]">
                {hotelBooking.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-secondary)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {hotelBooking.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <HotelBookingSandbox />
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
