import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, move } from '../../components/ThreeHelpers';
import { FONT_MONO, FONT_SANS } from '../../components/MicroHUD';

export const Scene01BBumper: React.FC<{
  durationInFrames: number;
  topicTitle: string;
  chips: string[];
}> = ({ durationInFrames, topicTitle, chips }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const alpha = ease(move(f, 7, 26)) * (1 - ease(move(f, durationInFrames - 30, durationInFrames - 10)));
  const rise = (delay: number) =>
    spring({ frame: f - delay, fps, config: { damping: 18, stiffness: 158, mass: 0.74 } });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 50% 38%, #FFFDF8 0%, #EFF5FB 54%, #DCEBF7 100%)',
        fontFamily: FONT_SANS,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(14, 116, 144, 0.14) 1.5px, transparent 1.5px)',
          backgroundSize: '34px 34px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 405,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: alpha,
          transform: `translateY(${21 * (1 - rise(14))}px)`,
        }}
      >
        <span
          style={{
            backgroundColor: '#0F2747',
            color: '#F8FAFC',
            borderRadius: 60,
            padding: '12px 26px',
            fontFamily: FONT_MONO,
            fontSize: 25,
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          YUK, BELAJAR BARENG
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 887,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          fontSize: 92,
          fontWeight: 850,
          letterSpacing: -4,
          opacity: alpha,
          transform: `scale(${0.88 + 0.12 * rise(28)})`,
        }}
      >
        <span style={{ color: '#0084FF' }}>Afif</span>
        <span
          style={{
            backgroundColor: '#FF4B2B',
            color: '#FFFFFF',
            borderRadius: 20,
            padding: '0 26px',
          }}
        >
          Edu
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1040,
          left: 112,
          right: 112,
          backgroundColor: '#FFFDF8',
          border: '1.5px solid #CBD5E1',
          borderRadius: 28,
          textAlign: 'center',
          padding: '28px 28px',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.14)',
          opacity: alpha,
          transform: `translateY(${25 * (1 - rise(42))}px)`,
        }}
      >
        <div style={{ fontSize: 50, color: '#0F172A', fontWeight: 850, letterSpacing: -1.8 }}>
          {topicTitle}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
            marginTop: 22,
            transform: `scale(${rise(52)})`,
          }}
        >
          {chips.slice(0, 3).map((chip, i) => (
            <span
              key={chip}
              style={{
                fontSize: 24,
                fontWeight: 800,
                backgroundColor: ['#E0F2FE', '#FFEDD5', '#DCFCE7'][i],
                color: '#0F172A',
                borderRadius: 50,
                padding: '10px 6px',
                whiteSpace: 'nowrap',
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
