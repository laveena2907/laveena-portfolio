import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PORTFOLIO_DATA } from '../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function ExperienceAndEducationSection() {
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lineEl = lineRef.current;
    if (!lineEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineEl,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: '#experience',
            start: 'top 72%',
            end: 'bottom 60%',
            scrub: 0.6,
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* EXPERIENCE: Margin-column editorial ledger with GSAP scroll spine */}
      <section
        id="experience"
        className="border-b border-[var(--border-hairline)] py-24 sm:py-32 paper-grain"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-14 max-w-xl space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Where I&apos;ve worked
            </h2>
            <p className="text-base text-[var(--ink-secondary)]">
              Hands-on internships shipping frontend modules, fixing UI bugs, and collaborating
              inside engineering workflows.
            </p>
          </div>

          <div className="relative pl-6 sm:pl-10">
            <div className="absolute top-1 bottom-1 left-0 w-[1px] bg-[var(--border-hairline)]" />
            <div
              ref={lineRef}
              className="absolute top-1 bottom-1 left-0 w-[2px] bg-[var(--accent-secondary)]"
            />

            <div className="divide-y divide-[var(--border-hairline)]">
              {PORTFOLIO_DATA.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-6 py-10 first:pt-2 last:pb-2"
                >
                  {/* Left Margin Column: Year + Organization */}
                  <div className="md:col-span-4 space-y-1">
                    <div className="font-serif-editorial italic text-2xl text-[var(--accent-secondary)]">
                      {exp.period}
                    </div>
                    <div className="font-display text-base font-semibold text-[var(--ink-primary)]">
                      {exp.organization}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)]">{exp.type}</div>
                  </div>

                  {/* Right Content Column */}
                  <div className="md:col-span-8 space-y-4">
                    <h3 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
                      {exp.role}
                    </h3>

                    <ul className="space-y-2.5 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
                      {exp.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5">
                          <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent-primary)]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {exp.stack.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[var(--bg-elevated)] border border-[var(--border-hairline)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* EDUCATION & ACHIEVEMENTS */}
      <section id="education" className="border-b border-[var(--border-hairline)] py-24 sm:py-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
            {/* Left: Clean Academic Ledger */}
            <div className="lg:col-span-7">
              <div className="mb-8 space-y-1.5">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)]">
                  Education
                </h2>
                <p className="text-sm text-[var(--ink-secondary)]">
                  Jaipur &amp; Alwar · Computer Science and CBSE schooling.
                </p>
              </div>

              <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
                {PORTFOLIO_DATA.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 py-6"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-[var(--accent-secondary)]">
                        {edu.period}
                      </div>
                      <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                        {edu.degree}
                      </h3>
                      <p className="text-sm text-[var(--ink-secondary)]">{edu.institution}</p>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <span className="font-serif-editorial text-2xl sm:text-3xl text-[var(--ink-primary)]">
                        {edu.scoreValue}
                      </span>
                      <span className="ml-2 text-xs text-[var(--ink-muted)]">{edu.scoreLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Highlights & Achievements */}
            <div className="lg:col-span-5">
              <div className="mb-8 space-y-1.5">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink-primary)]">
                  Beyond classes
                </h2>
                <p className="text-sm text-[var(--ink-secondary)]">
                  Algorithmic practice and national hackathon work.
                </p>
              </div>

              <div className="space-y-6">
                {PORTFOLIO_DATA.achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="border-l-2 border-[var(--accent-primary)] pl-5 py-1 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--accent-secondary)]">
                        {ach.where}
                      </span>
                      <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-primary)]">
                        {ach.badge}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                      {ach.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {ach.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
