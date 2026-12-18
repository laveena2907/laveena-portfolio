import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { ContactHorizonCanvas } from './three/ContactHorizonCanvas';
import {
  submitContactMessage,
  validateContactForm,
  type ValidationErrors,
} from '../lib/contactService';
import { trackEvent } from '../firebase.js';

export function ContactFooter({ theme }: { theme: 'light' | 'dark' }) {
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleCopy = async (value: string, type: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      void trackEvent('contact_copy', { field: type });
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // Clipboard unsupported
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const errors = validateContactForm({ name, email, subject, message, honeypot });
    if (Object.keys(errors).length > 0 && !honeypot.trim()) {
      setFieldErrors(errors);
      setFeedback({
        type: 'error',
        text: 'Please review the highlighted fields before sending.',
      });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      await submitContactMessage({ name, email, subject, message, honeypot });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setHoneypot('');
      setFeedback({
        type: 'success',
        text: 'Thanks for reaching out! Your message has been saved and I will get back to you soon.',
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Something went wrong while sending your message. Please try again.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer id="contact" className="relative overflow-hidden pt-24 pb-12 sm:pt-32">
      <ContactHorizonCanvas theme={theme} />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-[var(--border-hairline)] pb-16">
          {/* Left: Direct Personal Sign-off */}
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-primary)] leading-[1.06]">
              Want to talk about an internship, project, or role?{' '}
              <span className="font-serif-editorial italic font-normal text-[var(--accent-secondary)]">
                Say hello.
              </span>
            </h2>
            <p className="max-w-lg text-base text-[var(--ink-secondary)] leading-relaxed">
              I&apos;m currently pursuing my B.Tech in Computer Science (2027) and looking for Full
              Stack Developer opportunities where I can build real products and grow with a team.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-glass)] px-4 py-3 backdrop-blur-md">
                <a
                  href={PORTFOLIO_DATA.contact.emailHref}
                  className="flex items-center gap-2.5 text-sm font-medium text-[var(--ink-primary)] hover:text-[var(--accent-secondary)]"
                >
                  <Mail className="h-4 w-4 text-[var(--accent-secondary)]" />
                  {PORTFOLIO_DATA.contact.email}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(PORTFOLIO_DATA.contact.email, 'email')}
                  aria-label="Copy email address"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  {copied === 'email' ? (
                    <Check className="h-4 w-4 text-[var(--accent-primary)]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-glass)] px-4 py-3 backdrop-blur-md">
                <a
                  href={PORTFOLIO_DATA.contact.phoneHref}
                  className="flex items-center gap-2.5 text-sm font-medium text-[var(--ink-primary)] hover:text-[var(--accent-secondary)]"
                >
                  <Phone className="h-4 w-4 text-[var(--accent-primary)]" />
                  {PORTFOLIO_DATA.contact.phoneDisplay}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(PORTFOLIO_DATA.contact.phoneDisplay, 'phone')}
                  aria-label="Copy phone number"
                  className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  {copied === 'phone' ? (
                    <Check className="h-4 w-4 text-[var(--accent-primary)]" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {(PORTFOLIO_DATA.contact.linkedinUrl || PORTFOLIO_DATA.contact.githubUrl) && (
              <div className="flex gap-4 pt-1">
                {PORTFOLIO_DATA.contact.linkedinUrl && (
                  <a
                    href={PORTFOLIO_DATA.contact.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent-secondary)]"
                  >
                    LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {PORTFOLIO_DATA.contact.githubUrl && (
                  <a
                    href={PORTFOLIO_DATA.contact.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[var(--border-strong)] pb-0.5 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--accent-secondary)]"
                  >
                    GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Right: Firestore-backed Contact Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-3.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-glass)] p-6 backdrop-blur-md shadow-xs"
            >
              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                Send a quick note
              </div>

              {/* Hidden honeypot field for spam bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <input
                    type="text"
                    name="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="Your name"
                    maxLength={80}
                    required
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-secondary)] focus:outline-none"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs text-[var(--accent-secondary)]">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder="Your email"
                    maxLength={120}
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-secondary)] focus:outline-none"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs text-[var(--accent-secondary)]">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <input
                  type="text"
                  name="subject"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (fieldErrors.subject) setFieldErrors((p) => ({ ...p, subject: undefined }));
                  }}
                  placeholder="Subject (e.g., Full Stack Internship)"
                  maxLength={120}
                  required
                  aria-invalid={Boolean(fieldErrors.subject)}
                  className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-secondary)] focus:outline-none"
                />
                {fieldErrors.subject && (
                  <p className="mt-1 text-xs text-[var(--accent-secondary)]">
                    {fieldErrors.subject}
                  </p>
                )}
              </div>

              <div>
                <textarea
                  rows={3}
                  name="message"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: undefined }));
                  }}
                  placeholder="What are you working on?"
                  maxLength={2000}
                  required
                  aria-invalid={Boolean(fieldErrors.message)}
                  className="w-full resize-none rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-secondary)] focus:outline-none"
                />
                {fieldErrors.message && (
                  <p className="mt-1 text-xs text-[var(--accent-secondary)]">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                    feedback.type === 'success'
                      ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--ink-primary)]'
                      : 'border-[var(--accent-secondary)]/40 bg-[var(--accent-secondary)]/10 text-[var(--accent-secondary)]'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-tactile inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] hover:bg-[var(--accent-secondary)] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send message</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <span>Laveena Gupta · Jaipur, Rajasthan</span>
          <span>glaveena29@gmail.com</span>
        </div>
      </div>
    </footer>
  );
}
