'use client';

import { useGLTF, PerspectiveCamera, Environment, OrbitControls, KeyboardControls, useKeyboardControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef, useLayoutEffect, useMemo } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useControls, button } from 'leva';

gsap.registerPlugin(ScrollTrigger);

/**
 * WAYPOINTS: position + lookAt target (NO rotations!)
 * 
 * "position" = where the camera stands
 * "lookAt"   = what the camera is looking at (a point in space)
 * 
 * This completely avoids Euler angle issues.
 */
const waypoints = [
  { position: [5.35, 1.4, -0.07],  lookAt: [4.35, 1.4, -0.07] },    // Looking left
  { position: [2.74, 1.4, 0.03],   lookAt: [1.74, 1.4, 0.03] },     // Looking left
  { position: [-3.34, 1.4, -2.14], lookAt: [-4.34, 1.4, -2.14] },   // Looking left
  { position: [-3.24, 1.4, -2.15], lookAt: [-3.24, 1.4, -3.15] },   // Looking forward  
  { position: [0.89, 1.4, -2.08],  lookAt: [0.89, 1.4, -3.08] },    // Looking forward
  { position: [-0.05, 1.4, -6.33], lookAt: [-0.05, 1.4, -7.33] },   // Looking forward (into the gallery)
];

function InnerExperience() {
  const { scene } = useGLTF('/vr_gallery_house_baked.glb');
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const [, getKeys] = useKeyboardControls();

  // Animated values that GSAP will tween
  const animState = useRef({
    px: waypoints[0].position[0],
    py: waypoints[0].position[1],
    pz: waypoints[0].position[2],
    lx: waypoints[0].lookAt[0],
    ly: waypoints[0].lookAt[1],
    lz: waypoints[0].lookAt[2],
  });
  
  // const { debugCamera } = useControls({
  //   debugCamera: { value: false, label: '🚀 FREE ROAM MODE' },
  //   '📸 COPY VIEW': button(() => {
  //     if (cameraRef.current) {
  //       const p = cameraRef.current.position;
  //       // Calculate where the camera is looking
  //       const dir = new THREE.Vector3();
  //       cameraRef.current.getWorldDirection(dir);
  //       const lookTarget = p.clone().add(dir);
  //       const output = `{ position: [${p.x.toFixed(2)}, 1.40, ${p.z.toFixed(2)}], lookAt: [${lookTarget.x.toFixed(2)}, 1.40, ${lookTarget.z.toFixed(2)}] }`;
  //       console.log('%c' + output, 'color: #d4af37; font-weight: bold; font-size: 14px;');
  //       alert('Logged! Check console (F12).');
  //     }
  //   }),
  // });
  const debugCamera = false;

  useLayoutEffect(() => {
    if (debugCamera) return;

    // Reset animated state
    animState.current.px = waypoints[0].position[0];
    animState.current.py = waypoints[0].position[1];
    animState.current.pz = waypoints[0].position[2];
    animState.current.lx = waypoints[0].lookAt[0];
    animState.current.ly = waypoints[0].lookAt[1];
    animState.current.lz = waypoints[0].lookAt[2];

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#scroll-container',
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        },
      });

      waypoints.forEach((wp, i) => {
        if (i === 0) return;

        tl.to(animState.current, {
          px: wp.position[0],
          py: wp.position[1],
          pz: wp.position[2],
          lx: wp.lookAt[0],
          ly: wp.lookAt[1],
          lz: wp.lookAt[2],
          ease: 'none',
          duration: 1,
        });
      });
    });

    return () => ctx.revert();
  }, [debugCamera]);

  // Apply position + lookAt every frame (no Euler angles!)
  useFrame(() => {
    if (!cameraRef.current || debugCamera) return;

    cameraRef.current.position.set(
      animState.current.px,
      animState.current.py,
      animState.current.pz
    );
    cameraRef.current.lookAt(
      animState.current.lx,
      animState.current.ly,
      animState.current.lz
    );
  });

  // WASD movement for debug
  useFrame((state, delta) => {
    if (debugCamera && cameraRef.current) {
      const keys = getKeys();
      const speed = 4 * delta;
      const direction = new THREE.Vector3();
      cameraRef.current.getWorldDirection(direction);
      const right = new THREE.Vector3().crossVectors(cameraRef.current.up, direction).normalize();
      if (keys.forward) cameraRef.current.position.addScaledVector(direction, speed);
      if (keys.backward) cameraRef.current.position.addScaledVector(direction, -speed);
      if (keys.left) cameraRef.current.position.addScaledVector(right, speed);
      if (keys.right) cameraRef.current.position.addScaledVector(right, -speed);
      if (keys.up) cameraRef.current.position.y += speed;
      if (keys.down) cameraRef.current.position.y -= speed;
    }
  });

  return (
    <>
      <Environment preset="city" />
      <PerspectiveCamera makeDefault ref={cameraRef} fov={75} />
      {debugCamera && <OrbitControls makeDefault enableDamping panSpeed={0.5} rotateSpeed={0.5} screenSpacePanning />}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <primitive object={scene} />
    </>
  );
}

export default function Experience() {
  const map = useMemo(() => [
    { name: 'forward', keys: ['w', 'W'] },
    { name: 'backward', keys: ['s', 'S'] },
    { name: 'left', keys: ['a', 'A'] },
    { name: 'right', keys: ['d', 'D'] },
    { name: 'up', keys: ['e', 'E'] },
    { name: 'down', keys: ['q', 'Q'] },
  ], []);

  return (
    <KeyboardControls map={map}>
      <InnerExperience />
    </KeyboardControls>
  );
}

useGLTF.preload('/vr_gallery_house_baked.glb');
