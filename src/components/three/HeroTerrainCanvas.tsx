import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HeroTerrainCanvasProps {
  theme: 'light' | 'dark';
}

/**
 * Minimalist, architectural 3D contour-ribbon field that responds gently
 * to pointer movement and scroll without overpowering typography.
 */
export function HeroTerrainCanvas({ theme }: HeroTerrainCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<'light' | 'dark'>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 6.8);
    camera.lookAt(0, -0.15, 0);

    // 22 delicate architectural contour ribbons spaced cleanly in depth
    const ribbonCount = 22;
    const pointsPerRibbon = 96;
    const ribbonWidth = 15;
    const ribbonDepth = 6.5;

    const ribbons: {
      line: THREE.Line;
      geo: THREE.BufferGeometry;
      mat: THREE.LineBasicMaterial;
      zBase: number;
      index: number;
    }[] = [];

    for (let r = 0; r < ribbonCount; r++) {
      const zBase = (r / (ribbonCount - 1) - 0.5) * ribbonDepth;
      const positions = new Float32Array(pointsPerRibbon * 3);

      for (let i = 0; i < pointsPerRibbon; i++) {
        const x = (i / (pointsPerRibbon - 1) - 0.5) * ribbonWidth;
        positions[i * 3] = x;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = zBase;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const isAccentRibbon = r % 6 === 0;
      const mat = new THREE.LineBasicMaterial({
        color: 0x2d4a36,
        transparent: true,
        opacity: isAccentRibbon ? 0.24 : 0.13,
      });

      const line = new THREE.Line(geo, mat);
      line.position.y = -0.75;
      scene.add(line);
      ribbons.push({ line, geo, mat, zBase, index: r });
    }

    const targetMouse = new THREE.Vector2(0, 0);
    const currentMouse = new THREE.Vector2(0, 0);
    let scrollProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetMouse.set(nx, ny);
    };

    const onScroll = () => {
      const h = container.clientHeight || window.innerHeight;
      scrollProgress = Math.min(Math.max(window.scrollY / h, 0), 1.4);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const isDark = themeRef.current === 'dark';

      currentMouse.lerp(targetMouse, 0.05);
      const mx = currentMouse.x * 5.5;
      const mz = -currentMouse.y * 2.5;

      ribbons.forEach(({ geo, mat, zBase, index }) => {
        const isAccent = index % 6 === 0;
        mat.color.setHex(
          isAccent ? (isDark ? 0xd96248 : 0xa63a2b) : isDark ? 0x8fb573 : 0x2d4a36
        );
        mat.opacity = isAccent ? (isDark ? 0.28 : 0.24) : isDark ? 0.14 : 0.13;

        const attr = geo.attributes.position as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;

        for (let i = 0; i < pointsPerRibbon; i++) {
          const x = arr[i * 3];
          const d = Math.hypot(x - mx, zBase - mz);
          const cursorLift = Math.exp(-d * 0.48) * 0.55;
          const wave =
            Math.sin(x * 0.42 + t * 0.55 + index * 0.28) * 0.28 +
            Math.cos(x * 0.22 - t * 0.35 + zBase * 0.5) * 0.18;

          arr[i * 3 + 1] = wave + cursorLift;
        }
        attr.needsUpdate = true;
      });

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, currentMouse.x * 0.35, 0.04);
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        1.35 + currentMouse.y * 0.2 - scrollProgress * 0.65,
        0.04
      );
      camera.lookAt(0, -0.25 - scrollProgress * 0.3, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      ribbons.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full w-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
