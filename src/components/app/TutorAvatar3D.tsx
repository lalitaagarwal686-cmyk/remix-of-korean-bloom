import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

import type { TutorState } from "@/lib/ai/types";

/** Browser-only, locally rendered 3D tutor; it does not imply live human video. */
export default function TutorAvatar3D({ state, amplitude }: { state: TutorState; amplitude: number }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(state);
  const amplitudeRef = useRef(amplitude);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    amplitudeRef.current = amplitude;
  }, [amplitude]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setUnavailable(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 30);
    camera.position.set(0, 0.05, 5.2);
    camera.lookAt(0, -0.14, 0);

    const colorFromToken = (token: string) => {
      const source = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context || !source) return new THREE.Color();
      context.fillStyle = source;
      context.fillRect(0, 0, 1, 1);
      const pixel = context.getImageData(0, 0, 1, 1).data;
      return new THREE.Color().setRGB(
        (pixel[0] ?? 0) / 255,
        (pixel[1] ?? 0) / 255,
        (pixel[2] ?? 0) / 255,
      );
    };

    const colorFromMix = (expression: string) => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return new THREE.Color();
      context.fillStyle = expression;
      context.fillRect(0, 0, 1, 1);
      const pixel = context.getImageData(0, 0, 1, 1).data;
      return new THREE.Color().setRGB(
        (pixel[0] ?? 0) / 255,
        (pixel[1] ?? 0) / 255,
        (pixel[2] ?? 0) / 255,
      );
    };

    const material = (color: THREE.Color, roughness = 0.68) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });
    const skin = material(colorFromMix("color-mix(in srgb, var(--accent-soft) 48%, var(--card))"));
    const hair = material(colorFromToken("--foreground"), 0.84);
    const outfit = material(colorFromToken("--primary"), 0.72);
    const shirt = material(colorFromToken("--card"), 0.84);
    const eye = material(colorFromToken("--foreground"), 0.45);
    const eyeLight = material(colorFromToken("--card"), 0.25);
    const mouthMaterial = material(colorFromToken("--accent"), 0.5);

    const figure = new THREE.Group();
    scene.add(figure);

    const addSphere = (
      parent: THREE.Object3D,
      mat: THREE.Material,
      position: [number, number, number],
      scale: [number, number, number],
    ) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), mat);
      mesh.position.set(...position);
      mesh.scale.set(...scale);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    addSphere(figure, outfit, [0, -1.18, 0], [1.06, 0.82, 0.48]);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.52, 24), skin);
    neck.position.set(0, -0.58, 0);
    figure.add(neck);
    addSphere(figure, shirt, [0, -1.1, 0.43], [0.28, 0.69, 0.09]);

    const head = new THREE.Group();
    figure.add(head);
    addSphere(head, skin, [0, 0.1, 0], [0.82, 1.04, 0.73]);
    addSphere(head, skin, [-0.79, 0.02, 0], [0.17, 0.24, 0.16]);
    addSphere(head, skin, [0.79, 0.02, 0], [0.17, 0.24, 0.16]);

    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.63),
      hair,
    );
    hairCap.position.set(0, 0.49, 0.03);
    hairCap.scale.set(1.02, 0.94, 1);
    head.add(hairCap);
    addSphere(head, hair, [-0.31, 0.73, 0.56], [0.37, 0.2, 0.22]);
    addSphere(head, hair, [0.02, 0.78, 0.62], [0.33, 0.18, 0.2]);
    addSphere(head, hair, [0.32, 0.7, 0.55], [0.34, 0.2, 0.22]);

    for (const x of [-0.29, 0.29]) {
      addSphere(head, eyeLight, [x, 0.16, 0.64], [0.115, 0.12, 0.065]);
      addSphere(head, eye, [x, 0.16, 0.697], [0.055, 0.073, 0.035]);
      addSphere(head, eyeLight, [x - 0.014, 0.19, 0.727], [0.018, 0.02, 0.012]);
    }

    addSphere(head, skin, [0, -0.06, 0.69], [0.09, 0.14, 0.11]);
    const mouth = addSphere(head, mouthMaterial, [0, -0.33, 0.655], [0.15, 0.045, 0.04]);

    scene.add(new THREE.HemisphereLight(colorFromToken("--card"), colorFromToken("--primary"), 2.25));
    const keyLight = new THREE.DirectionalLight(colorFromToken("--card"), 2.4);
    keyLight.position.set(-2.2, 3.2, 4.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(colorFromToken("--accent-soft"), 1.15);
    fillLight.position.set(2.4, 0.8, 2.2);
    scene.add(fillLight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(new THREE.Color(), 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "absolute inset-0 size-full";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const elapsed = clock.getElapsedTime();
      const isSpeaking = stateRef.current === "speaking";
      const isCelebrating = stateRef.current === "celebrating";
      if (!reducedMotion) {
        figure.rotation.y = Math.sin(elapsed * 0.72) * 0.055;
        figure.position.y = Math.sin(elapsed * 1.45) * 0.025;
        head.rotation.z = Math.sin(elapsed * 0.5) * 0.018;
      }
      const pulse = (Math.sin(elapsed * 12.5) + 1) * 0.5;
      mouth.scale.y = isSpeaking
        ? 0.045 + pulse * (0.13 + amplitudeRef.current * 0.08)
        : isCelebrating
          ? 0.13
          : 0.045;
      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((item) => item.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className="absolute inset-0" aria-label="Animated 3D Korean tutor avatar">
      {unavailable ? (
        <div className="grid size-full place-items-center p-5 text-center text-sm text-muted-foreground">
          3D view is not available in this browser.
        </div>
      ) : null}
    </div>
  );
}