import { CAT_COLORS } from "@/constants/data";
import { AtomViewerProps } from "@/types";
import { memo, useEffect, useRef } from "react";
import * as THREE from "three";

export const AtomViewer3D = memo(function AtomViewer3D({ element, simplified }: AtomViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const w = container.clientWidth;
    const h = container.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const p1 = new THREE.PointLight(0x6ea8fe, 1.2, 20);
    p1.position.set(3, 3, 5);
    scene.add(p1);
    const p2 = new THREE.PointLight(0xfe6ea8, 0.6, 20);
    p2.position.set(-3, -2, 3);
    scene.add(p2);

    const colors = CAT_COLORS[element.categoryKey] || CAT_COLORS.U;
    const accentColor = new THREE.Color(colors.accent);

    // Nucleus
    const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 32), new THREE.MeshPhongMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.3, shininess: 80 }));
    scene.add(nucleus);

    // Nucleon bumps
    const bumpCount = simplified ? Math.min(element.protons, 8) : Math.min(element.protons, 16);
    const bumpGeo = new THREE.SphereGeometry(0.12, 12, 12);
    for (let i = 0; i < bumpCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / bumpCount);
      const theta = Math.sqrt(bumpCount * Math.PI) * phi;
      const bump = new THREE.Mesh(bumpGeo, new THREE.MeshPhongMaterial({ color: i % 2 === 0 ? 0xee5555 : 0x5588ee, shininess: 60 }));
      bump.position.setFromSpherical(new THREE.Spherical(0.38, phi, theta));
      nucleus.add(bump);
    }

    // Electron shells
    const shells = element.shells || [];
    const maxShells = simplified ? Math.min(shells.length, 4) : shells.length;
    const electronGroups: { group: THREE.Group; speed: number; baseRotY: number }[] = [];
    const elGeo = new THREE.SphereGeometry(0.07, 12, 12);
    const elMat = new THREE.MeshPhongMaterial({ color: 0xffffff, emissive: 0x88bbff, emissiveIntensity: 0.6 });

    for (let s = 0; s < maxShells; s++) {
      const radius = 1.0 + s * 0.7;
      const count = simplified ? Math.min(shells[s], 8) : Math.min(shells[s], 16);

      const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.01, radius + 0.01, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, side: THREE.DoubleSide }));
      ring.rotation.x = Math.PI / 2 + s * 0.2 - 0.3;
      ring.rotation.y = s * 0.5;
      scene.add(ring);

      const group = new THREE.Group();
      group.rotation.x = ring.rotation.x;
      group.rotation.y = ring.rotation.y;
      for (let e = 0; e < count; e++) {
        const a = (e / count) * Math.PI * 2;
        const el = new THREE.Mesh(elGeo, elMat);
        el.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
        group.add(el);
      }
      scene.add(group);
      electronGroups.push({ group, speed: 0.3 / (s + 1), baseRotY: ring.rotation.y });
    }

    // Drag controls
    let isDragging = false;
    let prevX = 0,
      prevY = 0;
    let rotX = 0,
      rotY = 0;

    const onDown = (e: globalThis.MouseEvent | globalThis.TouchEvent) => {
      isDragging = true;
      const pt = "touches" in e ? e.touches[0] : e;
      prevX = pt.clientX;
      prevY = pt.clientY;
    };
    const onMove = (e: globalThis.MouseEvent | globalThis.TouchEvent) => {
      if (!isDragging) return;
      const pt = "touches" in e ? e.touches[0] : e;
      rotY += (pt.clientX - prevX) * 0.005;
      rotX += (pt.clientY - prevY) * 0.005;
      prevX = pt.clientX;
      prevY = pt.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      camera.position.z = Math.max(3, Math.min(12, camera.position.z + e.deltaY * 0.005));
    };

    container.addEventListener("mousedown", onDown);
    container.addEventListener("mousemove", onMove);
    container.addEventListener("mouseup", onUp);
    container.addEventListener("touchstart", onDown, { passive: true });
    container.addEventListener("touchmove", onMove, { passive: true });
    container.addEventListener("touchend", onUp);
    container.addEventListener("wheel", onWheel, { passive: true });

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      t += 0.016;
      if (!prefersReduced) {
        const s = 1 + Math.sin(t * 1.5) * 0.03;
        nucleus.scale.set(s, s, s);
        electronGroups.forEach((eg) => {
          eg.group.rotation.y = eg.baseRotY + t * eg.speed;
        });
      }
      scene.rotation.x = rotX;
      scene.rotation.y = rotY;
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth,
        nh = container.clientHeight;
      renderer.setSize(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(frameRef.current);
      ro.disconnect();
      container.removeEventListener("mousedown", onDown);
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseup", onUp);
      container.removeEventListener("touchstart", onDown);
      container.removeEventListener("touchmove", onMove);
      container.removeEventListener("touchend", onUp);
      container.removeEventListener("wheel", onWheel);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [element.number, simplified]);

  return <div ref={mountRef} style={{ width: "100%", height: "100%", cursor: "grab", touchAction: "none" }} />;
});
