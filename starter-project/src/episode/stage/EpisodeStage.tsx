import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import {
  clamp,
  DeterministicCamera,
  glideCamera,
  LightweightStudioLights,
  mix,
  type CameraSpec,
} from '../../components/ThreeHelpers';
import { FacelessForearm3D } from '../../components/FacelessActor3D';
import { makeBlueprintGridTexture } from './StageTextures';
import { HydraulicPress3D } from './Instruments3D';

export type StageView =
  | 'hook-wide'
  | 'bp-overview'
  | 'bp-xray-detail'
  | 'bp-math'
  | 'quiz-table';

export interface EpisodeStageProps {
  frame: number;
  view: StageView;
  progress: number;
  level?: number;
  xray?: number;
  phase?: number;
  world?: 'grounded' | 'blueprint';
}

/**
 * Kamera deterministik tunggal yang dibagi antara <DeterministicCamera> dan MicroCallout 2D.
 */
export function episodeCamera(view: StageView, progress: number): CameraSpec {
  const p = clamp(progress);
  switch (view) {
    case 'hook-wide':
      return glideCamera([-0.2, 3.1, 8.6], [0.25, 2.75, 7.6], [0.0, 1.65, 0], [0.15, 1.75, 0], p, 45, 43);
    case 'bp-overview':
      return glideCamera([-0.35, 3.15, 8.8], [0.1, 2.95, 8.1], [-0.1, 1.85, 0], [0.0, 1.80, 0], p, 45, 44);
    case 'bp-xray-detail':
      return glideCamera([0.1, 2.95, 8.1], [0.25, 2.35, 6.9], [0.0, 1.80, 0], [0.15, 1.45, 0], p, 44, 41);
    case 'bp-math':
      // Framing lebar menampilkan kedua silinder di bawah-kiri sambil memberi ruang StepMathCard di kanan-atas
      return glideCamera([0.25, 3.35, 10.6], [0.20, 3.25, 10.2], [0.35, 2.25, 0], [0.35, 2.20, 0], p, 46, 45);
    case 'quiz-table':
      return glideCamera([0.0, 3.35, 9.1], [0.0, 3.55, 9.6], [0, 2.05, 0], [0, 2.05, 0], p, 45, 46);
  }
}

function GroundedWorkshopWorld() {
  return (
    <>
      <color attach="background" args={['#EAE4D9']} />
      <fog attach="fog" args={['#EAE4D9', 14, 32]} />
      <LightweightStudioLights dark={false} />
      {/* Meja bengkel kayu hangat */}
      <mesh position={[0, -0.16, 0]} receiveShadow>
        <boxGeometry args={[18, 0.32, 10]} />
        <meshStandardMaterial color="#8B5E3C" roughness={0.72} />
      </mesh>
      <mesh position={[0, 6.0, -5.0]}>
        <planeGeometry args={[26, 15]} />
        <meshStandardMaterial color="#E5DFD3" roughness={0.9} />
      </mesh>
    </>
  );
}

function BlueprintStudioWorld() {
  const gridTex = useMemo(() => makeBlueprintGridTexture([8, 6]), []);
  return (
    <>
      <color attach="background" args={['#08162B']} />
      <fog attach="fog" args={['#08162B', 14, 32]} />
      <LightweightStudioLights dark />
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 20]} />
        <meshStandardMaterial map={gridTex} roughness={0.8} metalness={0.1} />
      </mesh>
      <mesh position={[0, 7.0, -5.0]}>
        <planeGeometry args={[28, 16]} />
        <meshStandardMaterial map={gridTex} roughness={0.85} metalness={0.08} />
      </mesh>
    </>
  );
}

export const EpisodeStage: React.FC<EpisodeStageProps> = ({
  frame,
  view,
  progress,
  level = 0.2,
  xray = 0,
  phase = 0,
  world = 'blueprint',
}) => {
  const seconds = frame / 30;
  const lv = clamp(level);
  const leftHandleY = mix(2.15, 1.25, lv) + 1.32;

  return (
    <ThreeCanvas
      width={1080}
      height={1920}
      dpr={1}
      camera={{ near: 0.05, far: 120 }}
      gl={{ antialias: true, alpha: false }}
      shadows="percentage"
    >
      <DeterministicCamera spec={episodeCamera(view, progress)} />
      {world === 'grounded' ? <GroundedWorkshopWorld /> : <BlueprintStudioWorld />}

      <HydraulicPress3D
        position={[0, 0, 0]}
        level={lv}
        xray={xray}
        flowPhase={phase}
        seconds={seconds}
      />

      {view === 'hook-wide' && (
        <FacelessForearm3D
          side="left"
          tipPosition={[-1.48, leftHandleY, 0.06]}
          sleeveColor="#1D4ED8"
          pressAngle={lv * 0.12}
        />
      )}
    </ThreeCanvas>
  );
};
