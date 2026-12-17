import React from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';

const FONT_SANS = '"Plus Jakarta Sans", "DejaVu Sans", Arial, sans-serif';

export interface AfifEduMorphOverlayProps {
  /** Frame global mulainya Scene 01B (Brand Break) */
  breakStart: number;
  /** Frame global mulainya Scene 02 tepat setelah Brand Break */
  afterBreakStart: number;
  /** Opsional: daftar frame mulai scene berikutnya untuk variasi halus tinggi dock pill */
  sceneStarts?: number[];
  right?: number;
  baseTop?: number;
}

/**
 * Persistent Shared-Element Logo Morph Overlay — Standar Wajib Afif Edu.
 * Pill terkunci width=198, height=50 (boxSizing: border-box), nol backdropFilter.
 */
export const AfifEduMorphOverlay: React.FC<AfifEduMorphOverlayProps> = ({
  breakStart,
  afterBreakStart,
  sceneStarts = [],
  right = 140,
  baseTop = 183,
}) => {
  const frame = useCurrentFrame();

  const morphIn = interpolate(frame, [breakStart - 10, breakStart + 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const morphOut = interpolate(frame, [afterBreakStart - 18, afterBreakStart + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const heroProgress = morphIn * (1 - morphOut);

  // Variasi lembut posisi vertikal pill antar scene agar selalu di dalam safe zone
  let dockTop = baseTop;
  for (let i = 0; i < sceneStarts.length; i++) {
    const st = sceneStarts[i];
    if (st > afterBreakStart + 20) {
      const shift = i % 2 === 0 ? 12 : 0;
      const t = interpolate(frame, [st - 8, st + 10], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      dockTop = dockTop * (1 - t) + (baseTop + shift) * t;
    }
  }

  const PILL_WIDTH = 198;
  const PILL_HEIGHT = 50;
  const smallLogoSize = 36;
  const smallLogoCenterX = 1080 - right - PILL_WIDTH + 9 + smallLogoSize / 2;
  const smallLogoCenterY = dockTop + PILL_HEIGHT / 2;

  const heroLogoCenterX = 540;
  const heroLogoCenterY = 670;
  const heroLogoSize = 276;

  const arcOffsetY = -Math.sin(heroProgress * Math.PI) * 55;
  const currCenterX = interpolate(heroProgress, [0, 1], [smallLogoCenterX, heroLogoCenterX]);
  const currCenterY =
    interpolate(heroProgress, [0, 1], [smallLogoCenterY, heroLogoCenterY]) + arcOffsetY;
  const currSize = interpolate(heroProgress, [0, 1], [smallLogoSize, heroLogoSize]);
  const heroBreath = 1 + Math.sin(frame / 14) * 0.022 * heroProgress;

  const pillChromeOpacity = interpolate(heroProgress, [0, 0.22], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ringOpacity = interpolate(heroProgress, [0.45, 0.95], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 60,
        fontFamily: FONT_SANS,
      }}
    >
      {pillChromeOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: dockTop,
            right,
            width: PILL_WIDTH,
            height: PILL_HEIGHT,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 10,
            backgroundColor: 'rgba(18, 20, 26, 0.93)',
            padding: '0 14px 0 52px',
            borderRadius: 999,
            border: '1.5px solid rgba(255, 255, 255, 0.18)',
            boxShadow: '0 10px 24px rgba(0, 0, 0, 0.26)',
            opacity: pillChromeOpacity,
          }}
        >
          <span style={{ color: '#F8FAFC', fontSize: 23, fontWeight: 800, letterSpacing: '-0.01em' }}>
            Afif
          </span>
          <span
            style={{
              backgroundColor: '#FF4B2B',
              color: '#FFFFFF',
              fontSize: 21,
              fontWeight: 800,
              padding: '2px 10px',
              borderRadius: 8,
            }}
          >
            Edu
          </span>
        </div>
      )}

      {ringOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: currCenterX,
            top: currCenterY,
            width: 380,
            height: 380,
            transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * ringOpacity})`,
            opacity: ringOpacity,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 16,
              borderRadius: 999,
              background:
                'radial-gradient(circle, rgba(0,132,255,0.22) 0%, rgba(255,75,43,0.16) 55%, rgba(255,255,255,0) 75%)',
            }}
          />
          <svg
            width="380"
            height="380"
            viewBox="0 0 380 380"
            style={{ position: 'absolute', inset: 0, transform: `rotate(${frame * 0.7}deg)` }}
          >
            <circle
              cx="190"
              cy="190"
              r="172"
              fill="none"
              stroke="rgba(0, 132, 255, 0.42)"
              strokeWidth="3.5"
              strokeDasharray="16 14"
            />
          </svg>
          <svg
            width="380"
            height="380"
            viewBox="0 0 380 380"
            style={{ position: 'absolute', inset: 0, transform: `rotate(${-frame * 1.15}deg)` }}
          >
            <circle
              cx="190"
              cy="190"
              r="152"
              fill="none"
              stroke="rgba(255, 75, 43, 0.55)"
              strokeWidth="4"
              strokeDasharray="72 165"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: currCenterX,
          top: currCenterY,
          width: currSize,
          height: currSize,
          transform: `translate(-50%, -50%) scale(${heroBreath})`,
          borderRadius: 999,
          backgroundColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          border:
            heroProgress > 0.1
              ? `${interpolate(heroProgress, [0, 1], [0, 6])}px solid rgba(255,255,255,0.95)`
              : 'none',
          boxShadow:
            heroProgress > 0.1
              ? `0 ${interpolate(heroProgress, [0, 1], [4, 28])}px ${interpolate(heroProgress, [0, 1], [10, 68])}px rgba(15, 23, 42, ${interpolate(heroProgress, [0, 1], [0.15, 0.28])})`
              : 'none',
        }}
      >
        <Img
          src={staticFile('assets/logo-afifedu.png')}
          style={{ width: '86%', height: '86%', objectFit: 'contain' }}
        />
      </div>
    </div>
  );
};
