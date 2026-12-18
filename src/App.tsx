import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { InteractiveCursor } from './components/ui/InteractiveCursor';
import { ScrollProgressRail } from './components/ui/ScrollProgressRail';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutAndSkillsSection } from './components/AboutAndSkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ExperienceAndEducationSection } from './components/ExperienceAndEducationSection';
import { ContactFooter } from './components/ContactFooter';
import { initFirebaseAnalytics, trackEvent } from './firebase.js';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    void initFirebaseAnalytics().then((analytics) => {
      if (analytics) {
        void trackEvent('portfolio_view');
      }
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        localStorage.setItem('lg-theme', next);
      } catch {
        // Ignore storage errors
      }
      void trackEvent('theme_toggle', { theme: next });
      return next;
    });
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    void trackEvent('section_navigate', { section: id });
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -20 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-300">
      <InteractiveCursor />
      <ScrollProgressRail />
      <Navbar theme={theme} onToggleTheme={toggleTheme} onNavigate={handleNavigate} />

      <main>
        <HeroSection theme={theme} onNavigate={handleNavigate} />
        <AboutAndSkillsSection theme={theme} />
        <ProjectsSection theme={theme} />
        <ExperienceAndEducationSection />
      </main>

      <ContactFooter theme={theme} />
    </div>
  );
}

export default App;
