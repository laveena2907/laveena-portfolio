import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronRight, Sparkles, X } from 'lucide-react';
import type { SkillCategory } from '../../data/portfolio';

interface SkillsConstellationCanvasProps {
  categories: SkillCategory[];
  activeCategory: SkillCategory['id'] | 'all';
  theme: 'light' | 'dark';
  selectedSkillName: string | null;
  onSelectCategory?: (cat: SkillCategory['id'] | 'all') => void;
  onSelectSkill?: (skillName: string | null) => void;
}

interface SkillNodeMeta {
  name: string;
  contextTag: string;
  implementationNote: string;
  categoryId: SkillCategory['id'];
  categoryLabel: string;
  lightColor: string;
  darkColor: string;
  basePos: THREE.Vector3;
}

interface HoveredLabel {
  name: string;
  categoryLabel: string;
  x: number;
  y: number;
  color: string;
}

export function SkillsConstellationCanvas({
  categories,
  activeCategory,
  theme,
  selectedSkillName,
  onSelectCategory,
  onSelectSkill,
}: SkillsConstellationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeCatRef = useRef(activeCategory);
  const themeRef = useRef(theme);
  const selectedNameRef = useRef(selectedSkillName);
  const onSelectCatRef = useRef(onSelectCategory);
  const onSelectSkillRef = useRef(onSelectSkill);

  const [hovered, setHovered] = useState<HoveredLabel | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const flatSkills = useMemo(() => {
    const list: {
      name: string;
      contextTag: string;
      implementationNote: string;
      categoryLabel: string;
      color: string;
    }[] = [];
    categories.forEach((cat) => {
      cat.items.forEach((item) => {
        list.push({
          name: item.name,
          contextTag: item.contextTag,
          implementationNote: item.implementationNote,
          categoryLabel: cat.label,
          color: theme === 'dark' ? cat.darkColor : cat.lightColor,
        });
      });
    });
    return list;
  }, [categories, theme]);

  const selectedDetail = useMemo(
    () => flatSkills.find((s) => s.name === selectedSkillName) || null,
    [flatSkills, selectedSkillName]
  );

  useEffect(() => {
    activeCatRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    selectedNameRef.current = selectedSkillName;
  }, [selectedSkillName]);

  useEffect(() => {
    onSelectCatRef.current = onSelectCategory;
  }, [onSelectCategory]);

  useEffect(() => {
    onSelectSkillRef.current = onSelectSkill;
  }, [onSelectSkill]);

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

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 7.6);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const guideMat = new THREE.MeshBasicMaterial({
      color: 0x191815,
      transparent: true,
      opacity: 0.1,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.008, 8, 96), guideMat);
    ring1.rotation.x = Math.PI * 0.44;
    rootGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.008, 8, 84), guideMat);
    ring2.rotation.y = Math.PI * 0.35;
    ring2.rotation.x = Math.PI * 0.25;
    rootGroup.add(ring2);

    // Core origin polyhedron
    const hubGeo = new THREE.OctahedronGeometry(0.45, 0);
    const hubMat = new THREE.LineBasicMaterial({
      color: 0xa63a2b,
      transparent: true,
      opacity: 0.72,
    });
    const hubWire = new THREE.LineSegments(new THREE.WireframeGeometry(hubGeo), hubMat);
    rootGroup.add(hubWire);

    // Selection reticle ring attached to selected node
    const reticleGeo = new THREE.TorusGeometry(0.32, 0.018, 12, 36);
    const reticleMat = new THREE.MeshBasicMaterial({
      color: 0xa63a2b,
      transparent: true,
      opacity: 0.95,
    });
    const reticleMesh = new THREE.Mesh(reticleGeo, reticleMat);
    reticleMesh.visible = false;
    rootGroup.add(reticleMesh);

    const nodesMeta: SkillNodeMeta[] = [];
    const nodeMeshes: THREE.Mesh[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const haloMaterials: THREE.LineBasicMaterial[] = [];
    const nodeGeo = new THREE.OctahedronGeometry(0.18, 0);
    const hitGeo = new THREE.SphereGeometry(0.42, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const totalItems = categories.reduce((sum, c) => sum + c.items.length, 0);
    let globalIdx = 0;

    categories.forEach((cat, catIdx) => {
      const catAngle = (catIdx / categories.length) * Math.PI * 2;
      const clusterCenter = new THREE.Vector3(
        Math.cos(catAngle) * 1.48,
        (catIdx % 2 === 0 ? 1 : -1) * 0.52,
        Math.sin(catAngle) * 1.48
      );

      cat.items.forEach((item, itemIdx) => {
        const localAngle = (itemIdx / Math.max(cat.items.length, 1)) * Math.PI * 2 + catIdx * 0.5;
        const spread = 0.86 + (globalIdx / totalItems) * 0.52;
        const pos = new THREE.Vector3(
          clusterCenter.x + Math.cos(localAngle) * spread,
          clusterCenter.y + Math.sin(localAngle * 1.3) * 0.7,
          clusterCenter.z + Math.sin(localAngle) * spread
        );

        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(cat.lightColor),
          transparent: true,
          opacity: 0.95,
        });
        const mesh = new THREE.Mesh(nodeGeo, mat);
        mesh.position.copy(pos);
        mesh.userData = { index: nodesMeta.length };

        // Generous invisible raycast collider so clicking 3D nodes feels effortless
        const hitCollider = new THREE.Mesh(hitGeo, hitMat);
        hitCollider.userData = { index: nodesMeta.length };
        mesh.add(hitCollider);
        hitMeshes.push(hitCollider);

        const haloMat = new THREE.LineBasicMaterial({
          color: 0x191815,
          transparent: true,
          opacity: 0.22,
        });
        haloMaterials.push(haloMat);
        const halo = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.26, 0)),
          haloMat
        );
        mesh.add(halo);

        rootGroup.add(mesh);
        nodeMeshes.push(mesh);
        nodesMeta.push({
          name: item.name,
          contextTag: item.contextTag,
          implementationNote: item.implementationNote,
          categoryId: cat.id,
          categoryLabel: cat.label,
          lightColor: cat.lightColor,
          darkColor: cat.darkColor,
          basePos: pos.clone(),
        });
        globalIdx++;
      });
    });

    const edgePositions: number[] = [];
    nodesMeta.forEach((meta, i) => {
      nodesMeta.forEach((other, j) => {
        if (j > i && meta.categoryId === other.categoryId) {
          edgePositions.push(
            meta.basePos.x,
            meta.basePos.y,
            meta.basePos.z,
            other.basePos.x,
            other.basePos.y,
            other.basePos.z
          );
        }
      });
    });
    nodesMeta.forEach((meta) => {
      edgePositions.push(0, 0, 0, meta.basePos.x, meta.basePos.y, meta.basePos.z);
    });

    const edgesGeo = new THREE.BufferGeometry();
    edgesGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
    const edgesMat = new THREE.LineBasicMaterial({
      color: 0x191815,
      transparent: true,
      opacity: 0.14,
    });
    rootGroup.add(new THREE.LineSegments(edgesGeo, edgesMat));

    // Orbit + Click Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let dragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let prevPointer = { x: 0, y: 0 };
    let rotVel = { x: 0, y: 0.0022 };
    let hoveredIndex = -1;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      setIsDragging(true);
      pointerDownPos = { x: e.clientX, y: e.clientY };
      prevPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      if (dragging) {
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        rotVel.y = dx * 0.006;
        rotVel.x = dy * 0.006;
        rootGroup.rotation.y += dx * 0.007;
        rootGroup.rotation.x = THREE.MathUtils.clamp(
          rootGroup.rotation.x + dy * 0.007,
          -0.9,
          0.9
        );
        prevPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      dragging = false;
      setIsDragging(false);

      if (moved < 6) {
        const rect = container.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.index as number;
          const meta = nodesMeta[hitIdx];
          onSelectSkillRef.current?.(meta.name);
        }
      }
    };

    const onPointerLeave = () => {
      dragging = false;
      setIsDragging(false);
      pointer.set(-99, -99);
      hoveredIndex = -1;
      setHovered(null);
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointerleave', onPointerLeave);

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
    const worldVec = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const isDark = themeRef.current === 'dark';

      // Sync theme colors
      const edgeHex = isDark ? 0xefece4 : 0x191815;
      edgesMat.color.setHex(edgeHex);
      edgesMat.opacity = isDark ? 0.14 : 0.15;
      guideMat.color.setHex(edgeHex);
      guideMat.opacity = isDark ? 0.08 : 0.1;
      hubMat.color.setHex(isDark ? 0xd96248 : 0xa63a2b);
      reticleMat.color.setHex(isDark ? 0xd96248 : 0xa63a2b);
      haloMaterials.forEach((hm) => hm.color.setHex(edgeHex));

      if (!dragging && hoveredIndex === -1) {
        rootGroup.rotation.y += rotVel.y;
        rootGroup.rotation.x = THREE.MathUtils.clamp(
          rootGroup.rotation.x + rotVel.x,
          -0.9,
          0.9
        );
        rotVel.x *= 0.92;
        rotVel.y = THREE.MathUtils.lerp(rotVel.y, 0.0022, 0.03);
      }

      hubWire.rotation.y = -t * 0.4;
      hubWire.rotation.x = t * 0.25;

      const currentCat = activeCatRef.current;
      const selName = selectedNameRef.current;
      let selectedMeshRef: THREE.Mesh | null = null;

      nodeMeshes.forEach((mesh, idx) => {
        const meta = nodesMeta[idx];
        const isMatch = currentCat === 'all' || meta.categoryId === currentCat;
        const isHover = idx === hoveredIndex;
        const isSelected = selName === meta.name;

        mesh.position.y = meta.basePos.y + Math.sin(t * 1.4 + idx) * 0.055;
        mesh.rotation.y = t * 0.6 + idx;

        const targetScale = isSelected ? 1.85 : isHover ? 1.6 : isMatch ? 1.12 : 0.65;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);

        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.color.set(isDark ? meta.darkColor : meta.lightColor);
        mat.opacity = THREE.MathUtils.lerp(
          mat.opacity,
          isSelected || isHover ? 1.0 : isMatch ? 0.92 : 0.22,
          0.12
        );

        if (isSelected) selectedMeshRef = mesh;
      });

      if (selectedMeshRef) {
        const sm = selectedMeshRef as THREE.Mesh;
        reticleMesh.visible = true;
        reticleMesh.position.copy(sm.position);
        reticleMesh.rotation.x = t * 1.2;
        reticleMesh.rotation.y = t * 1.6;
      } else {
        reticleMesh.visible = false;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);

      if (hits.length > 0 && !dragging) {
        const hitIdx = hits[0].object.userData.index as number;
        hoveredIndex = hitIdx;
        const meta = nodesMeta[hitIdx];
        hits[0].object.getWorldPosition(worldVec);
        worldVec.project(camera);

        const cw = container.clientWidth;
        const ch = container.clientHeight;
        const sx = (worldVec.x * 0.5 + 0.5) * cw;
        const sy = (-(worldVec.y * 0.5) + 0.5) * ch;

        setHovered({
          name: meta.name,
          categoryLabel: meta.categoryLabel,
          x: sx,
          y: sy,
          color: isDark ? meta.darkColor : meta.lightColor,
        });
        dom.style.cursor = 'pointer';
      } else {
        if (hoveredIndex !== -1) {
          hoveredIndex = -1;
          setHovered(null);
        }
        dom.style.cursor = dragging ? 'grabbing' : 'grab';
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointerleave', onPointerLeave);
      nodeGeo.dispose();
      hitGeo.dispose();
      hitMat.dispose();
      hubGeo.dispose();
      reticleGeo.dispose();
      reticleMat.dispose();
      edgesGeo.dispose();
      edgesMat.dispose();
      guideMat.dispose();
      hubMat.dispose();
      haloMaterials.forEach((hm) => hm.dispose());
      nodeMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [categories]);

  const cycleNextSkill = () => {
    if (flatSkills.length === 0) return;
    const idx = flatSkills.findIndex((s) => s.name === selectedSkillName);
    const next = flatSkills[(idx + 1) % flatSkills.length];
    onSelectSkill?.(next.name);
  };

  return (
    <div className="relative h-[440px] sm:h-[490px] w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-elevated)] overflow-hidden shadow-sm">
      <div ref={containerRef} className="h-full w-full" />

      {/* Top HUD */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between text-xs text-[var(--ink-secondary)]">
        <span className="flex items-center gap-2 font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-secondary)]" />
          Interactive skill map
        </span>
        <span className="text-[11px] text-[var(--ink-muted)]">
          {isDragging ? 'Rotating...' : 'Drag to rotate · Click any node'}
        </span>
      </div>

      {/* Floating 3D-projected node hover badge */}
      {hovered && hovered.name !== selectedSkillName && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[135%] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 px-3 py-1.5 shadow-lg backdrop-blur-md"
          style={{ left: hovered.x, top: hovered.y }}
        >
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hovered.color }} />
            <span className="font-display text-xs font-semibold text-[var(--ink-primary)]">
              {hovered.name}
            </span>
          </div>
          <div className="text-[11px] text-[var(--ink-secondary)]">
            Click to see how I used it
          </div>
        </div>
      )}

      {/* Selected Node Implementation Inspector Card */}
      {selectedDetail ? (
        <div className="absolute bottom-4 left-4 right-4 z-20 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-glass)] p-4 backdrop-blur-md shadow-lg">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: selectedDetail.color }}
                />
                <span className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  {selectedDetail.name}
                </span>
                <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                  {selectedDetail.categoryLabel} · {selectedDetail.contextTag}
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-primary)]">
                <span className="font-medium text-[var(--accent-secondary)] mr-1.5">
                  Where I used it:
                </span>
                {selectedDetail.implementationNote}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={cycleNextSkill}
                title="Next node"
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-tech text-[10px] text-[var(--ink-primary)] hover:border-[var(--accent-secondary)] cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onSelectSkill?.(null)}
                aria-label="Close skill note"
                className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {categories.map((cat) => (
              <span key={cat.id} className="flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: theme === 'dark' ? cat.darkColor : cat.lightColor,
                  }}
                />
                {cat.label}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[var(--accent-secondary)]">
            <Sparkles className="h-3 w-3" />
            Click a 3D node to inspect
          </span>
        </div>
      )}
    </div>
  );
}
