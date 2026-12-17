import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';

export type Point = [number, number, number];

export const clamp = (n: number): number => Math.max(0, Math.min(1, n));
export const ease = (n: number): number => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const move = (f: number, a: number, b: number): number => clamp((f - a) / Math.max(1, b - a));

/** Hash deterministik pengganti Math.random() tanpa seed. */
export const detNoise = (seed: number): number => {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export interface CameraSpec {
  position: Point;
  target: Point;
  fov: number;
}

export function glideCamera(
  posA: Point,
  posB: Point,
  targetA: Point,
  targetB: Point,
  progress: number,
  fovA: number,
  fovB = fovA
): CameraSpec {
  const t = ease(progress);
  return {
    position: [mix(posA[0], posB[0], t), mix(posA[1], posB[1], t), mix(posA[2], posB[2], t)],
    target: [
      mix(targetA[0], targetB[0], t),
      mix(targetA[1], targetB[1], t),
      mix(targetA[2], targetB[2], t),
    ],
    fov: mix(fovA, fovB, t),
  };
}

export function project3DToScreen(
  worldPos: Point,
  spec: CameraSpec,
  width = 1080,
  height = 1920
): { x: number; y: number; visible: boolean } {
  const cam = new THREE.PerspectiveCamera(spec.fov, width / height, 0.05, 160);
  cam.position.set(spec.position[0], spec.position[1], spec.position[2]);
  cam.lookAt(spec.target[0], spec.target[1], spec.target[2]);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  const vec = new THREE.Vector3(worldPos[0], worldPos[1], worldPos[2]);
  vec.project(cam);
  return {
    x: (vec.x * 0.5 + 0.5) * width,
    y: (-vec.y * 0.5 + 0.5) * height,
    visible: vec.z >= -1 && vec.z <= 1,
  };
}

/** Mengunci kamera Three.js secara deterministik dari frame Remotion (tanpa useFrame). */
export const DeterministicCamera: React.FC<{ spec: CameraSpec }> = ({ spec }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(spec.position[0], spec.position[1], spec.position[2]);
  if ('fov' in camera && camera.fov !== spec.fov) {
    camera.fov = spec.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(spec.target[0], spec.target[1], spec.target[2]);
  camera.updateMatrixWorld();
  return null;
};

/** Pencahayaan studio 3-titik ringan (shadow 1024x1024, 0 MB HDRI, aman untuk RAM 200-300 MB). */
export const LightweightStudioLights: React.FC<{ dark?: boolean }> = ({ dark = true }) => {
  return (
    <>
      <ambientLight intensity={dark ? 0.46 : 0.72} />
      <hemisphereLight
        args={[dark ? '#93C5FD' : '#FFFDF8', dark ? '#091529' : '#B6A998', dark ? 0.85 : 1.15]}
      />
      <directionalLight
        position={[5.5, 10.5, 6.8]}
        intensity={dark ? 2.0 : 1.85}
        color={dark ? '#FFF7ED' : '#FFF8EA'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-6, 4.5, -4.5]}
        intensity={dark ? 1.25 : 0.65}
        color={dark ? '#38BDF8' : '#BAE6FD'}
      />
      <directionalLight position={[0, 2.5, 9.5]} intensity={0.85} color="#E0F2FE" />
    </>
  );
};
