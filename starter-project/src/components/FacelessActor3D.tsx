import React from 'react';
import type { Point } from './ThreeHelpers';

/**
 * Tangan & Lengan 3D Prosedural 100% Faceless (0 KB file GLB — hemat RAM untuk VM Linux Muse).
 * Arahkan pangkal lengan masuk dari tepi luar kiri/kanan bingkai kamera.
 */
export const FacelessForearm3D: React.FC<{
  side: 'left' | 'right';
  tipPosition: Point;
  sleeveColor?: string;
  pressAngle?: number;
}> = ({ side, tipPosition, sleeveColor = '#1E3A8A', pressAngle = 0 }) => {
  // Rotasi +Z memiringkan bagian atas (+Y) ke arah kiri (-X) keluar tepi layar kiri
  const tiltDir = side === 'left' ? 1 : -1;

  return (
    <group position={tipPosition} rotation={[0, 0, tiltDir * (0.72 + pressAngle)]}>
      {/* Lengan baju panjang mengarah penuh keluar bingkai layar */}
      <mesh position={[0, 2.05, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.16, 3.1, 20]} />
        <meshStandardMaterial color={sleeveColor} roughness={0.76} />
      </mesh>
      {/* Manset putih lengan baju */}
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.168, 0.158, 0.14, 20]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
      </mesh>
      {/* Pergelangan kulit halus */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.125, 0.108, 0.34, 20]} />
        <meshStandardMaterial color="#E5B89B" roughness={0.55} />
      </mesh>
      {/* Telapak tangan */}
      <mesh position={[0, 0.04, 0]} scale={[1.15, 0.95, 0.62]} castShadow>
        <sphereGeometry args={[0.135, 20, 16]} />
        <meshStandardMaterial color="#E5B89B" roughness={0.55} />
      </mesh>
      {/* Empat jari sedikit melengkung natural */}
      {[-0.085, -0.028, 0.028, 0.085].map((ox, i) => (
        <mesh key={i} position={[ox, -0.11, 0.015]} rotation={[0.18, 0, 0]} castShadow>
          <capsuleGeometry args={[0.024, 0.14, 6, 12]} />
          <meshStandardMaterial color="#E5B89B" roughness={0.55} />
        </mesh>
      ))}
      {/* Ibu jari */}
      <mesh position={[tiltDir * 0.13, -0.02, 0.035]} rotation={[0.15, 0, -tiltDir * 0.55]} castShadow>
        <capsuleGeometry args={[0.026, 0.10, 6, 12]} />
        <meshStandardMaterial color="#E5B89B" roughness={0.55} />
      </mesh>
    </group>
  );
};

/**
 * Figur Manusia Editorial 3D Prosedural 100% FACELESS (wajah mulus polos tanpa mata/hidung/mulut, 0 KB GLB).
 */
export const FacelessFigure3D: React.FC<{
  position?: Point;
  rotationY?: number;
  scale?: number;
  shirtColor?: string;
  armRaise?: number;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  shirtColor = '#0284C7',
  armRaise = 0.25,
}) => {
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Kaki kiri & kanan */}
      {[-0.14, 0.14].map((lx, idx) => (
        <group key={idx} position={[lx, 0, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.62, 8, 16]} />
            <meshStandardMaterial color="#1E293B" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.06, 0.05]} castShadow>
            <boxGeometry args={[0.16, 0.11, 0.28]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
          </mesh>
        </group>
      ))}
      {/* Torso baju */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <capsuleGeometry args={[0.23, 0.46, 10, 20]} />
        <meshStandardMaterial color={shirtColor} roughness={0.68} />
      </mesh>
      {/* Leher + Kepala Polos 100% FACELESS + Rambut */}
      <mesh position={[0, 1.44, 0]}>
        <cylinderGeometry args={[0.065, 0.075, 0.12, 16]} />
        <meshStandardMaterial color="#E5B89B" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.61, 0]} castShadow>
        <sphereGeometry args={[0.165, 24, 20]} />
        <meshStandardMaterial color="#E5B89B" roughness={0.52} />
      </mesh>
      <mesh position={[0, 1.66, -0.02]} rotation={[-0.22, 0, 0]}>
        <sphereGeometry args={[0.172, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshStandardMaterial color="#1E293B" roughness={0.82} />
      </mesh>
      {/* Lengan kanan beranimasi */}
      <group position={[0.29, 1.28, 0]} rotation={[-armRaise * 1.1, 0, -0.18]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.36, 8, 14]} />
          <meshStandardMaterial color={shirtColor} roughness={0.68} />
        </mesh>
        <mesh position={[0, -0.47, 0]}>
          <sphereGeometry args={[0.062, 14, 12]} />
          <meshStandardMaterial color="#E5B89B" roughness={0.55} />
        </mesh>
      </group>
      {/* Lengan kiri */}
      <group position={[-0.29, 1.28, 0]} rotation={[-0.12, 0, 0.16]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <capsuleGeometry args={[0.068, 0.36, 8, 14]} />
          <meshStandardMaterial color={shirtColor} roughness={0.68} />
        </mesh>
        <mesh position={[0, -0.47, 0]}>
          <sphereGeometry args={[0.062, 14, 12]} />
          <meshStandardMaterial color="#E5B89B" roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
};
