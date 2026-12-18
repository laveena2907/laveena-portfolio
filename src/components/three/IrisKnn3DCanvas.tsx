import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

type IrisSpecies = 'Setosa' | 'Versicolor' | 'Virginica';

interface IrisSample {
  x: number;
  y: number;
  z: number;
  species: IrisSpecies;
}

function getSpeciesColors(theme: 'light' | 'dark'): Record<IrisSpecies, string> {
  return theme === 'dark'
    ? { Setosa: '#8fb573', Versicolor: '#d4a853', Virginica: '#d96248' }
    : { Setosa: '#2d4a36', Versicolor: '#b08230', Virginica: '#a63a2b' };
}

function buildIrisDataset(): IrisSample[] {
  const samples: IrisSample[] = [];
  const seeded = (seed: number) => {
    const v = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return v - Math.floor(v);
  };

  const clusters: {
    species: IrisSpecies;
    center: [number, number, number];
    spread: [number, number, number];
  }[] = [
    { species: 'Setosa', center: [-1.05, -1.05, -1.05], spread: [0.42, 0.32, 0.25] },
    { species: 'Versicolor', center: [0.15, 0.15, 0.08], spread: [0.48, 0.45, 0.38] },
    { species: 'Virginica', center: [0.95, 1.02, 1.05], spread: [0.52, 0.46, 0.44] },
  ];

  let idx = 1;
  clusters.forEach((cluster) => {
    for (let i = 0; i < 24; i++) {
      const rx = (seeded(idx++) - 0.5) * 2 * cluster.spread[0];
      const ry = (seeded(idx++) - 0.5) * 2 * cluster.spread[1];
      const rz = (seeded(idx++) - 0.5) * 2 * cluster.spread[2];
      samples.push({
        x: cluster.center[0] + rx,
        y: cluster.center[1] + ry,
        z: cluster.center[2] + rz,
        species: cluster.species,
      });
    }
  });
  return samples;
}

export function IrisKnn3DCanvas({ theme }: { theme: 'light' | 'dark' }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [kValue, setKValue] = useState<1 | 3 | 5 | 7>(5);
  const [probe, setProbe] = useState<{ x: number; y: number; z: number }>({
    x: 0.22,
    y: 0.28,
    z: 0.18,
  });

  const speciesColors = useMemo(() => getSpeciesColors(theme), [theme]);
  const dataset = useMemo(() => buildIrisDataset(), []);

  const classification = useMemo(() => {
    const withDist = dataset
      .map((pt, idx) => ({
        idx,
        pt,
        dist: Math.hypot(pt.x - probe.x, pt.y - probe.y, pt.z - probe.z),
      }))
      .sort((a, b) => a.dist - b.dist);

    const neighbors = withDist.slice(0, kValue);
    const votes: Record<IrisSpecies, number> = {
      Setosa: 0,
      Versicolor: 0,
      Virginica: 0,
    };
    neighbors.forEach((n) => {
      votes[n.pt.species] += 1;
    });

    const predicted = (Object.keys(votes) as IrisSpecies[]).sort(
      (a, b) => votes[b] - votes[a]
    )[0];

    return { neighbors, votes, predicted };
  }, [dataset, kValue, probe]);

  const probeRef = useRef(probe);
  const neighborsRef = useRef(classification.neighbors);
  const themeRef = useRef(theme);

  useEffect(() => {
    probeRef.current = probe;
    neighborsRef.current = classification.neighbors;
  }, [probe, classification.neighbors]);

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

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 290;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(3.4, 2.4, 4.1);
    camera.lookAt(0, 0, 0);

    const spaceGroup = new THREE.Group();
    scene.add(spaceGroup);

    const boxGeo = new THREE.BoxGeometry(3.4, 3.4, 3.4);
    const boxMat = new THREE.LineBasicMaterial({ color: 0x191815, transparent: true, opacity: 0.18 });
    spaceGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), boxMat));

    const sphereGeo = new THREE.SphereGeometry(0.068, 14, 14);
    const sampleMeshes: { mesh: THREE.Mesh; species: IrisSpecies }[] = [];
    dataset.forEach((sample) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(getSpeciesColors(themeRef.current)[sample.species]),
        transparent: true,
        opacity: 0.92,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(sample.x, sample.y, sample.z);
      spaceGroup.add(mesh);
      sampleMeshes.push({ mesh, species: sample.species });
    });

    const probeGeo = new THREE.OctahedronGeometry(0.13, 0);
    const probeMat = new THREE.MeshBasicMaterial({ color: 0x191815 });
    const probeMesh = new THREE.Mesh(probeGeo, probeMat);
    spaceGroup.add(probeMesh);

    const probeRingMat = new THREE.LineBasicMaterial({ color: 0xa63a2b, transparent: true, opacity: 0.9 });
    const probeRing = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.21, 0)),
      probeRingMat
    );
    probeMesh.add(probeRing);

    const maxLines = 7;
    const linePosAttr = new THREE.Float32BufferAttribute(new Float32Array(maxLines * 2 * 3), 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', linePosAttr);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x191815,
      transparent: true,
      opacity: 0.72,
    });
    spaceGroup.add(new THREE.LineSegments(lineGeo, lineMat));

    let dragging = false;
    let prev = { x: 0, y: 0 };
    const dom = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      prev = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      spaceGroup.rotation.y += dx * 0.009;
      spaceGroup.rotation.x = THREE.MathUtils.clamp(
        spaceGroup.rotation.x + dy * 0.008,
        -0.8,
        0.8
      );
      prev = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      dragging = false;
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);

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
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const isDark = themeRef.current === 'dark';
      const inkHex = isDark ? 0xefece4 : 0x191815;
      const palette = getSpeciesColors(themeRef.current);

      boxMat.color.setHex(inkHex);
      probeMat.color.setHex(inkHex);
      lineMat.color.setHex(inkHex);
      probeRingMat.color.setHex(isDark ? 0xd96248 : 0xa63a2b);
      sampleMeshes.forEach(({ mesh, species }) => {
        (mesh.material as THREE.MeshBasicMaterial).color.set(palette[species]);
      });

      if (!dragging) {
        spaceGroup.rotation.y += 0.003;
      }

      const p = probeRef.current;
      probeMesh.position.set(p.x, p.y, p.z);
      probeMesh.rotation.y += 0.03;

      const arr = linePosAttr.array as Float32Array;
      arr.fill(0);
      neighborsRef.current.forEach((n, idx) => {
        if (idx >= maxLines) return;
        const offset = idx * 6;
        arr[offset] = p.x;
        arr[offset + 1] = p.y;
        arr[offset + 2] = p.z;
        arr[offset + 3] = n.pt.x;
        arr[offset + 4] = n.pt.y;
        arr[offset + 5] = n.pt.z;
      });
      linePosAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      boxGeo.dispose();
      boxMat.dispose();
      sphereGeo.dispose();
      sampleMeshes.forEach(({ mesh }) => (mesh.material as THREE.Material).dispose());
      probeGeo.dispose();
      probeMat.dispose();
      probeRingMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [dataset]);

  return (
    <div className="space-y-4">
      <div className="relative h-64 sm:h-72 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden">
        <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-secondary)]">
          <span>3D Feature Space (Drag to Rotate)</span>
          <span
            className="rounded px-2 py-0.5 text-[var(--accent-ink)] font-semibold"
            style={{ backgroundColor: speciesColors[classification.predicted] }}
          >
            Predicted: Iris {classification.predicted}
          </span>
        </div>
        <div className="pointer-events-none absolute bottom-2.5 left-3 flex gap-3 font-mono-tech text-[10px] text-[var(--ink-secondary)]">
          {(['Setosa', 'Versicolor', 'Virginica'] as IrisSpecies[]).map((sp) => (
            <span key={sp} className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: speciesColors[sp] }} />
              {sp} ({classification.votes[sp]})
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
        <div>
          <div className="mb-1.5 flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
            <span>Neighbors (k)</span>
            <span className="text-[var(--ink-primary)] font-semibold">k = {kValue}</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {([1, 3, 5, 7] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKValue(k)}
                className={`rounded-md py-1 font-mono-tech text-xs transition-colors cursor-pointer ${
                  kValue === k
                    ? 'bg-[var(--accent-secondary)] text-[var(--accent-ink)] font-semibold'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
            <span>Probe Coordinates</span>
            <span className="text-[var(--ink-primary)]">
              ({probe.x.toFixed(1)}, {probe.y.toFixed(1)})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-tech text-[10px] text-[var(--ink-muted)] w-8">Petal</span>
            <input
              type="range"
              min={-1.4}
              max={1.4}
              step={0.05}
              value={probe.y}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setProbe((prev) => ({ ...prev, y: v, z: v * 0.9 }));
              }}
              className="w-full accent-[var(--accent-secondary)] cursor-pointer"
              aria-label="Adjust Petal Feature Coordinate"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-tech text-[10px] text-[var(--ink-muted)] w-8">Sepal</span>
            <input
              type="range"
              min={-1.4}
              max={1.4}
              step={0.05}
              value={probe.x}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                setProbe((prev) => ({ ...prev, x: v }));
              }}
              className="w-full accent-[var(--accent-primary)] cursor-pointer"
              aria-label="Adjust Sepal Feature Coordinate"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
