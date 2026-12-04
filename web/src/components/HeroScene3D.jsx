import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

/**
 * Atmospheric Three.js 3D particle & wireframe wave field.
 * Adds subtle spatial depth behind the hero without distracting from the product UI.
 */
export default function HeroScene3D({ variant = 'hero' }) {
  const containerRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 1.4, variant === '404' ? 4.8 : 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const isDark = theme === 'dark';
    const dotColor = isDark ? 0x2dd4bf : 0x0f766e;
    const meshColor = isDark ? 0x27272a : 0xd1d5db;

    // Subtle undulating particle terrain
    const countX = 36;
    const countZ = 22;
    const separation = 0.38;
    const total = countX * countZ;
    const positions = new Float32Array(total * 3);

    let idx = 0;
    for (let ix = 0; ix < countX; ix++) {
      for (let iz = 0; iz < countZ; iz++) {
        positions[idx] = (ix - countX / 2) * separation;
        positions[idx + 1] = 0;
        positions[idx + 2] = (iz - countZ / 2) * separation;
        idx += 3;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: dotColor,
      size: variant === '404' ? 0.055 : 0.042,
      transparent: true,
      opacity: isDark ? 0.65 : 0.45,
    });

    const points = new THREE.Points(geo, mat);
    points.rotation.x = 0.22;
    scene.add(points);

    // Subtle wireframe horizon plane
    const planeGeo = new THREE.PlaneGeometry(14, 8, 24, 14);
    const planeMat = new THREE.MeshBasicMaterial({
      color: meshColor,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.18 : 0.22,
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2.3;
    plane.position.y = -0.35;
    scene.add(plane);

    const mouse = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.3;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId;
    const clock = new THREE.Clock();
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const posAttr = geo.attributes.position;
      let i = 0;
      for (let ix = 0; ix < countX; ix++) {
        for (let iz = 0; iz < countZ; iz++) {
          const y =
            Math.sin((ix + t * 1.4) * 0.32) * 0.22 +
            Math.cos((iz + t * 1.1) * 0.38) * 0.22;
          posAttr.setY(i, y);
          i++;
        }
      }
      posAttr.needsUpdate = true;

      camera.position.x += (mouse.x - camera.position.x) * 0.04;
      camera.position.y += (1.4 - mouse.y - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, variant]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}
