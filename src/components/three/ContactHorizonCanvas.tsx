import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function ContactHorizonCanvas({ theme }: { theme: 'light' | 'dark' }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 5.2);
    camera.lookAt(0, 0, 0);

    const cols = 48;
    const rows = 20;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        positions[i * 3] = (c / (cols - 1) - 0.5) * 14;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = (r / (rows - 1) - 0.5) * 6;
        i++;
      }
    }

    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    const colorAttr = new THREE.BufferAttribute(colors, 3);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('color', colorAttr);

    const mat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
    });

    const points = new THREE.Points(geo, mat);
    points.position.y = -0.65;
    scene.add(points);

    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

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
    const c1 = new THREE.Color();
    const c2 = new THREE.Color();
    const tmp = new THREE.Color();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const isDark = themeRef.current === 'dark';

      c1.set(isDark ? '#8fb573' : '#2d4a36');
      c2.set(isDark ? '#d96248' : '#a63a2b');

      const arr = posAttr.array as Float32Array;
      const colArr = colorAttr.array as Float32Array;

      for (let idx = 0; idx < count; idx++) {
        const x = arr[idx * 3];
        const z = arr[idx * 3 + 2];
        const dist = Math.hypot(x - pointer.x * 5, z + pointer.y * 2);
        arr[idx * 3 + 1] =
          Math.sin(x * 0.65 + t * 0.9) * 0.28 +
          Math.cos(z * 0.9 + t * 0.7) * 0.18 +
          Math.exp(-dist * 0.55) * 0.55;

        const rNorm = Math.floor(idx / cols) / rows;
        tmp.copy(c1).lerp(c2, rNorm * 0.75);
        colArr[idx * 3] = tmp.r;
        colArr[idx * 3 + 1] = tmp.g;
        colArr[idx * 3 + 2] = tmp.b;
      }
      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-65"
      aria-hidden="true"
    />
  );
}
