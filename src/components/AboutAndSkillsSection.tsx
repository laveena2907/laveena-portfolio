import { useState } from 'react';
import { motion } from 'framer-motion';
import { PORTFOLIO_DATA, type SkillCategory } from '../data/portfolio';
import { SkillsConstellationCanvas } from './three/SkillsConstellationCanvas';

export function AboutAndSkillsSection({ theme }: { theme: 'light' | 'dark' }) {
  const [activeCat, setActiveCat] = useState<SkillCategory['id'] | 'all'>('all');
  const [selectedSkill, setSelectedSkill] = useState<string | null>('React');

  const visibleCategories =
    activeCat === 'all'
      ? PORTFOLIO_DATA.skills
      : PORTFOLIO_DATA.skills.filter((s) => s.id === activeCat);

  return (
    <section
      id="skills"
      className="relative border-b border-[var(--border-hairline)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Human Section Header */}
        <div className="mb-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Tools I reach for
            </h2>
            <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
              The languages, frameworks, and computer science fundamentals I&apos;ve actually put
              to work across internships, college builds, and problem solving.
            </p>
          </div>

          {/* Filter Strip */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`btn-tactile rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                activeCat === 'all'
                  ? 'bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                  : 'border border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              Everything
            </button>
            {PORTFOLIO_DATA.skills.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id === activeCat ? 'all' : cat.id)}
                className={`btn-tactile rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                  activeCat === cat.id
                    ? 'bg-[var(--accent-secondary)] text-[var(--accent-ink)]'
                    : 'border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Open Editorial Rows (Left) + Interactive 3D Graph (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
            {visibleCategories.map((category, idx) => {
              const accent = theme === 'dark' ? category.darkColor : category.lightColor;
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="py-6 first:pt-5 last:pb-5"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: accent }}
                      />
                      <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                        {category.label}
                      </h3>
                    </div>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {category.items.length} skills
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">{category.summary}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {category.items.map((item) => {
                      const isSelected = selectedSkill === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setSelectedSkill(isSelected ? null : item.name)}
                          className={`btn-tactile rounded-md border px-3 py-1 font-mono-tech text-xs cursor-pointer ${
                            isSelected
                              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-[var(--accent-ink)] font-medium'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {item.name}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right: 3D WebGL Skill Topology */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <SkillsConstellationCanvas
              categories={PORTFOLIO_DATA.skills}
              activeCategory={activeCat}
              theme={theme}
              selectedSkillName={selectedSkill}
              onSelectCategory={setActiveCat}
              onSelectSkill={setSelectedSkill}
            />
            <p className="mt-3 text-xs text-[var(--ink-muted)]">
              Drag to rotate the 3D skill map, or click any node to read a one-line note on how
              I&apos;ve applied it.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
