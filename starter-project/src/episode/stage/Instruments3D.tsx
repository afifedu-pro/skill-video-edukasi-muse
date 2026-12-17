import React, { useMemo } from 'react';
import { clamp, mix, type Point } from '../../components/ThreeHelpers';
import { makePressureDialTexture } from './StageTextures';

export interface HydraulicPress3DProps {
  position?: Point;
  /** 0..1 langkah tekan piston kecil -> angkat piston besar */
  level: number;
  /** 0 = dinding baja solid, 1 = cangkang kaca X-Ray transparan */
  xray: number;
  /** 0..1 intensitas panah aliran tekanan fluida di pipa penghubung */
  flowPhase?: number;
  seconds?: number;
}

/**
 * Model 3D Dongkrak Hidrolik U-Tube (Piston Kecil A1 vs Piston Besar A2 + Manometer + Beban Baja).
 * Geometri ringan (segmen 20-28) sehingga sangat hemat RAM di VM Linux Muse.
 */
export const HydraulicPress3D: React.FC<HydraulicPress3DProps> = ({
  position = [0, 0, 0],
  level,
  xray,
  flowPhase = 0,
  seconds = 0,
}) => {
  const dialTex = useMemo(() => makePressureDialTexture('N/cm²'), []);
  const lv = clamp(level);
  const xr = clamp(xray);

  // Piston kiri turun lebih jauh sementara piston kanan naik stabil (konservasi volume ilustratif)
  const leftPistonY = mix(2.15, 1.25, lv);
  const rightPistonY = mix(1.25, 1.95, lv);
  const shellOpacity = mix(1.0, 0.24, xr);
  const shellColor = xr > 0.15 ? '#7DD3FC' : '#475569';

  // Sudut jarum manometer (0 -> 20 N/cm²)
  const needleFrac = mix(0.08, 0.67, lv);
  const needleRotZ = ((225 - needleFrac * 270) * Math.PI) / 180;

  return (
    <group position={position}>
      {/* Dudukan dasar baja */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.28, 1.8]} />
        <meshStandardMaterial color="#1E293B" roughness={0.62} metalness={0.45} />
      </mesh>

      {/* Pipa penghubung horizontal bawah (Outer Shell + Inner Fluid) */}
      <mesh position={[0, 0.56, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.26, 0.26, 2.9, 22]} />
        <meshStandardMaterial
          color={shellColor}
          transparent={xr > 0.02}
          opacity={shellOpacity}
          roughness={0.25}
          metalness={mix(0.65, 0.1, xr)}
          depthWrite={xr < 0.05}
        />
      </mesh>
      <mesh position={[0, 0.56, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.20, 0.20, 3.0, 18]} />
        <meshStandardMaterial
          color="#0EA5E9"
          emissive="#0284C7"
          emissiveIntensity={mix(0.15, 0.65, xr)}
          roughness={0.18}
        />
      </mesh>

      {/* SILINDER KIRI SEMPIT (A1 = 5 cm²) */}
      <group position={[-1.45, 0, 0]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.38, 2.1, 24]} />
          <meshStandardMaterial
            color={shellColor}
            transparent={xr > 0.02}
            opacity={shellOpacity}
            roughness={0.22}
            metalness={mix(0.65, 0.1, xr)}
            depthWrite={xr < 0.05}
          />
        </mesh>
        {/* Kolom fluida kiri */}
        <mesh position={[0, 0.42 + (leftPistonY - 0.42) / 2, 0]}>
          <cylinderGeometry args={[0.31, 0.31, Math.max(0.2, leftPistonY - 0.42), 20]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={mix(0.15, 0.7, xr)}
            roughness={0.15}
          />
        </mesh>
        {/* Kepala & batang piston kiri */}
        <mesh position={[0, leftPistonY + 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.31, 0.31, 0.18, 22]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.82} />
        </mesh>
        <mesh position={[0, leftPistonY + 0.68, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 1.05, 16]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.22} metalness={0.85} />
        </mesh>
        <mesh position={[0, leftPistonY + 1.22, 0]} castShadow>
          <boxGeometry args={[0.62, 0.12, 0.24]} />
          <meshStandardMaterial color="#F97316" roughness={0.35} />
        </mesh>
      </group>

      {/* SILINDER KANAN LEBAR (A2 = 50 cm²) */}
      <group position={[1.35, 0, 0]}>
        <mesh position={[0, 1.38, 0]} castShadow>
          <cylinderGeometry args={[0.96, 0.96, 1.96, 28]} />
          <meshStandardMaterial
            color={shellColor}
            transparent={xr > 0.02}
            opacity={shellOpacity}
            roughness={0.22}
            metalness={mix(0.65, 0.1, xr)}
            depthWrite={xr < 0.05}
          />
        </mesh>
        {/* Kolom fluida kanan */}
        <mesh position={[0, 0.42 + (rightPistonY - 0.42) / 2, 0]}>
          <cylinderGeometry args={[0.88, 0.88, Math.max(0.2, rightPistonY - 0.42), 24]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#0284C7"
            emissiveIntensity={mix(0.15, 0.7, xr)}
            roughness={0.15}
          />
        </mesh>
        {/* Pelat piston besar + Balok Beban Baja 1.000 N */}
        <mesh position={[0, rightPistonY + 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.88, 0.88, 0.22, 26]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.25} metalness={0.82} />
        </mesh>
        <mesh position={[0, rightPistonY + 0.46, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.5, 18]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.28} metalness={0.8} />
        </mesh>
        <mesh position={[0, rightPistonY + 0.76, 0]} castShadow>
          <boxGeometry args={[1.55, 0.14, 1.1]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.6} />
        </mesh>
        {/* Balok beban baja */}
        <mesh position={[0, rightPistonY + 1.28, 0]} castShadow>
          <boxGeometry args={[1.28, 0.9, 0.92]} />
          <meshStandardMaterial color="#D97706" roughness={0.42} metalness={0.35} />
        </mesh>
      </group>

      {/* Manometer tekanan di tengah pipa */}
      <group position={[-0.12, 1.32, 0.28]}>
        <mesh position={[0, -0.45, -0.14]}>
          <cylinderGeometry args={[0.055, 0.055, 0.62, 14]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.14, 24]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.24} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.075]}>
          <circleGeometry args={[0.38, 24]} />
          <meshStandardMaterial map={dialTex} roughness={0.35} />
        </mesh>
        <group position={[0, 0, 0.09]} rotation={[0, 0, needleRotZ]}>
          <mesh position={[0.11, 0, 0]}>
            <boxGeometry args={[0.26, 0.025, 0.012]} />
            <meshStandardMaterial color="#EA580C" emissive="#EA580C" emissiveIntensity={0.3} />
          </mesh>
        </group>
      </group>

      {/* Panah partikel aliran tekanan saat mode X-Ray aktif */}
      {flowPhase > 0.05 &&
        [0, 1, 2, 3, 4].map((idx) => {
          const ph = (seconds * 0.75 + idx / 5) % 1;
          const x = mix(-1.2, 1.1, ph);
          return (
            <group key={idx} position={[x, 0.56, 0.24]} rotation={[0, 0, -Math.PI / 2]}>
              <mesh>
                <coneGeometry args={[0.085, 0.20, 12]} />
                <meshStandardMaterial
                  color="#FACC15"
                  emissive="#FACC15"
                  emissiveIntensity={1.2}
                />
              </mesh>
            </group>
          );
        })}
    </group>
  );
};
