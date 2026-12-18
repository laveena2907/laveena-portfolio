import { useEffect, useRef, useState } from 'react';

export function InteractiveCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      const targetEl = e.target as HTMLElement | null;
      const isInput = Boolean(targetEl?.closest('input, textarea, select'));
      setVisible(!isInput);

      const isActionable = Boolean(
        targetEl?.closest('a, button, [role="button"], [data-cursor]')
      );
      setInteractive(isActionable);
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    const tick = () => {
      // High-responsiveness lerp so the ring tracks cleanly without feeling sluggish
      current.x += (target.x - current.x) * 0.36;
      current.y += (target.y - current.y) * 0.36;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  if (!enabled) return null;

  const ringScale = pressed ? 'scale-90' : interactive ? 'scale-125' : 'scale-100';

  return (
    <>
      <div
        ref={ringRef}
        className={`pointer-events-none fixed top-0 left-0 z-50 -ml-3.5 -mt-3.5 h-7 w-7 transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <div
          className={`h-full w-full rounded-full border transition-[transform,border-color] duration-150 ease-out ${ringScale} ${
            interactive
              ? 'border-[var(--accent-secondary)]/85'
              : 'border-[var(--ink-primary)]/30'
          }`}
        />
      </div>
      <div
        ref={dotRef}
        className={`pointer-events-none fixed top-0 left-0 z-50 -ml-[2.5px] -mt-[2.5px] h-[5px] w-[5px] rounded-full bg-[var(--accent-secondary)] transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      />
    </>
  );
}
