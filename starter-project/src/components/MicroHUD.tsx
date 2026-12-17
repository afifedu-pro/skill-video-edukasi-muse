import type { ReactNode } from 'react';
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, mix, project3DToScreen, type CameraSpec, type Point } from './ThreeHelpers';

export const FONT_SANS = '"Plus Jakarta Sans", "DejaVu Sans", Arial, sans-serif';
export const FONT_MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';

const W = 1080;
const H = 1920;

export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface LineTiming {
  words: WordTiming[];
}

export function OpenCanvasHeader({
  kicker,
  headline,
  accent,
  dark = true,
  opacity = 1,
}: {
  kicker?: string;
  headline: string;
  accent?: string;
  dark?: boolean;
  opacity?: number;
}) {
  return (
    <>
      <AbsoluteFill
        style={{
          background: dark
            ? 'linear-gradient(180deg, rgba(6,15,31,0.88) 0%, rgba(8,22,43,0.52) 19%, transparent 38%)'
            : 'linear-gradient(180deg, rgba(244,240,232,0.90) 0%, rgba(244,240,232,0.55) 19%, transparent 38%)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 145,
          top: 244,
          opacity,
          pointerEvents: 'none',
        }}
      >
        {kicker && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 2.2,
              color: dark ? '#7DD3FC' : '#0369A1',
              marginBottom: 10,
              textTransform: 'uppercase',
            }}
          >
            {kicker}
          </div>
        )}
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: headline.length > 22 ? 60 : 68,
            lineHeight: 1.05,
            fontWeight: 850,
            letterSpacing: -2.2,
            color: dark ? '#F8FAFC' : '#0F172A',
            textShadow: dark ? '0 4px 16px rgba(4,12,26,0.85)' : '0 2px 6px rgba(255,255,255,0.85)',
            whiteSpace: 'pre-line',
          }}
        >
          {headline}
          {accent && (
            <span style={{ display: 'block', color: dark ? '#FACC15' : '#EA580C' }}>{accent}</span>
          )}
        </div>
      </div>
    </>
  );
}

export function MicroCallout({
  camera,
  point3D,
  boxAt,
  title,
  detail,
  dotColor = '#38BDF8',
  opacity = 1,
}: {
  camera: CameraSpec;
  point3D: Point;
  boxAt: [number, number];
  title: string;
  detail: string;
  dotColor?: string;
  opacity?: number;
}) {
  if (opacity <= 0.01) return null;
  const target = project3DToScreen(point3D, camera, W, H);
  const [bx, by] = boxAt;
  const elbowX = bx + (target.x - bx) * 0.45;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <path
          d={`M ${bx} ${by} L ${elbowX} ${by} L ${target.x} ${target.y}`}
          fill="none"
          stroke="rgba(8, 22, 43, 0.75)"
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${bx} ${by} L ${elbowX} ${by} L ${target.x} ${target.y}`}
          fill="none"
          stroke="#F8FAFC"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={target.x} cy={target.y} r={6.5} fill={dotColor} stroke="#FFFFFF" strokeWidth={2.5} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: bx,
          top: by,
          transform: 'translate(-50%, -50%)',
          minWidth: 215,
          maxWidth: 310,
          backgroundColor: 'rgba(10, 18, 34, 0.94)',
          border: '1.5px solid rgba(186, 230, 253, 0.36)',
          borderRadius: 12,
          padding: '10px 16px',
          boxShadow: '0 8px 22px rgba(0, 0, 0, 0.42)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: dotColor, flexShrink: 0 }}
          />
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: 0.8,
              color: '#F8FAFC',
              whiteSpace: 'nowrap',
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 19,
            fontWeight: 600,
            color: '#CBD5E1',
            marginTop: 3,
            lineHeight: 1.2,
          }}
        >
          {detail}
        </div>
      </div>
    </div>
  );
}

export function MiniTelemetryGauge({
  valueText,
  label,
  fraction,
  accent = '#F97316',
  top = 472,
  left = 72,
  opacity = 1,
}: {
  valueText: string;
  label: string;
  fraction: number;
  accent?: string;
  top?: number;
  left?: number;
  opacity?: number;
}) {
  if (opacity <= 0.01) return null;
  const f = clamp(fraction);
  const r = 46;
  const circ = Math.PI * r;
  const dashOffset = circ * (1 - f);

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        width: 174,
        backgroundColor: 'rgba(10, 18, 34, 0.94)',
        border: '1.5px solid rgba(148, 197, 255, 0.34)',
        borderRadius: 16,
        padding: '12px 14px 10px',
        textAlign: 'center',
        boxShadow: '0 10px 24px rgba(0,0,0,0.36)',
        opacity,
        pointerEvents: 'none',
      }}
    >
      <svg width={120} height={66} viewBox="0 0 120 66" style={{ display: 'block', margin: '0 auto' }}>
        <path
          d="M 14 58 A 46 46 0 0 1 106 58"
          fill="none"
          stroke="rgba(148, 163, 184, 0.28)"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d="M 14 58 A 46 46 0 0 1 106 58"
          fill="none"
          stroke={accent}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 29,
          fontWeight: 800,
          color: '#FFFFFF',
          fontVariantNumeric: 'tabular-nums',
          marginTop: -12,
        }}
      >
        {valueText}
      </div>
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 1.1,
          color: '#93C5FD',
          marginTop: 2,
          textTransform: 'uppercase',
        }}
      >
        {label}
      </div>
    </div>
  );
}

export function MythFactBadge({
  mythText,
  factText,
  flipProgress,
  top = 468,
}: {
  mythText: string;
  factText: string;
  flipProgress: number;
  top?: number;
}) {
  const strike = ease(clamp((flipProgress - 0.15) / 0.32));
  const showFact = flipProgress >= 0.55;
  const factPop = ease(clamp((flipProgress - 0.55) / 0.25));

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 72,
        right: 145,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          alignSelf: 'flex-start',
          backgroundColor: 'rgba(10, 18, 34, 0.96)',
          border: `1.5px solid ${showFact ? 'rgba(239, 68, 68, 0.55)' : 'rgba(248, 113, 113, 0.72)'}`,
          borderRadius: 12,
          padding: '10px 18px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: showFact ? 0.62 : 1 }}>
          <span style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: '#EF4444' }} />
          <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, color: '#FCA5A5' }}>
            MITOS
          </span>
          <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: '#E2E8F0' }}>
            {mythText}
          </span>
        </div>
        {strike > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              height: 4,
              width: `calc((100% - 28px) * ${strike})`,
              backgroundColor: '#EF4444',
              borderRadius: 4,
            }}
          />
        )}
      </div>

      {showFact && (
        <div
          style={{
            alignSelf: 'flex-start',
            backgroundColor: 'rgba(10, 28, 26, 0.95)',
            border: '2px solid rgba(34, 197, 94, 0.72)',
            borderRadius: 12,
            padding: '11px 18px',
            opacity: factPop,
            transform: `translateY(${mix(12, 0, factPop)}px)`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, backgroundColor: '#22C55E' }} />
            <span style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, color: '#4ADE80' }}>
              FAKTA
            </span>
            <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 700, color: '#F8FAFC' }}>
              {factText}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export function ModeledBadge({ top = 188, left = 72 }: { top?: number; left?: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        padding: '6px 14px',
        borderRadius: 999,
        backgroundColor: 'rgba(15, 29, 54, 0.92)',
        border: '1.5px solid rgba(148, 197, 255, 0.35)',
        fontFamily: FONT_MONO,
        fontSize: 17,
        fontWeight: 700,
        letterSpacing: 1.4,
        color: '#BAE6FD',
        pointerEvents: 'none',
      }}
    >
      DIMODELKAN
    </div>
  );
}

export function ArchivalPortraitCard({
  imagePath,
  name,
  years,
  caption,
  enterFrame,
  top = 456,
  left = 68,
}: {
  imagePath: string;
  name: string;
  years: string;
  caption: string;
  enterFrame: number;
  top?: number;
  left?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rel = frame - enterFrame;
  if (rel < 0) return null;

  const pop = spring({ frame: rel, fps, config: { damping: 18, stiffness: 150, mass: 0.75 } });
  const kenBurns = 1.0 + clamp(rel / 220) * 0.08;

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        width: 222,
        backgroundColor: 'rgba(12, 22, 40, 0.96)',
        border: '2px solid rgba(250, 204, 21, 0.68)',
        borderRadius: 16,
        padding: 9,
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
        opacity: clamp(pop * 1.2),
        transform: `translateY(${(1 - pop) * 24}px) scale(${0.92 + 0.08 * pop})`,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          height: 204,
          borderRadius: 10,
          overflow: 'hidden',
          backgroundColor: '#0F172A',
        }}
      >
        <Img
          src={staticFile(imagePath)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 18%',
            transform: `scale(${kenBurns})`,
          }}
        />
      </div>
      <div style={{ padding: '8px 4px 2px' }}>
        <div style={{ fontFamily: FONT_SANS, fontSize: 21, fontWeight: 800, color: '#F8FAFC' }}>
          {name}
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: '#FACC15' }}>
          {years}
        </div>
        <div style={{ fontFamily: FONT_SANS, fontSize: 16, fontWeight: 600, color: '#CBD5E1' }}>
          {caption}
        </div>
      </div>
    </div>
  );
}

export function ScanWipeOverlay({ progress }: { progress: number }) {
  const p = clamp(progress);
  if (p <= 0.005 || p >= 0.995) return null;
  const x = p * W;
  const alpha = Math.sin(p * Math.PI);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 45 }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: x - 64,
          width: 128,
          background:
            'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.45) 50%, rgba(56,189,248,0) 100%)',
          opacity: alpha,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: x - 2,
          width: 4,
          backgroundColor: '#E0F2FE',
          boxShadow: '0 0 22px #38BDF8',
          opacity: alpha,
        }}
      />
    </div>
  );
}

export function MicroPill({
  children,
  top,
  left = 72,
  right = 140,
  accent = '#38BDF8',
  bg = 'rgba(10, 18, 34, 0.94)',
  fontSize = 24,
}: {
  children: ReactNode;
  top: number;
  left?: number;
  right?: number;
  accent?: string;
  bg?: string;
  fontSize?: number;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        right,
        backgroundColor: bg,
        border: `1.8px solid ${accent}`,
        borderRadius: 14,
        padding: '10px 18px',
        fontFamily: FONT_SANS,
        fontSize,
        fontWeight: 800,
        color: '#F8FAFC',
        fontVariantNumeric: 'tabular-nums',
        boxShadow: '0 8px 20px rgba(0,0,0,0.34)',
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );
}

export interface MathStepRow {
  label: string;
  expression: string;
  resultChip?: string;
  tone: 'blue' | 'orange' | 'green';
}

export function StepMathCard({
  title,
  badge,
  rows,
  visibleSteps,
  top = 520,
  left = 420,
  right = 92,
}: {
  title: string;
  badge: string;
  rows: MathStepRow[];
  visibleSteps: number;
  top?: number;
  left?: number;
  right?: number;
}) {
  const palette = {
    blue: { bg: '#EFF6FF', border: '#60A5FA', label: '#1D4ED8' },
    orange: { bg: '#FFF7ED', border: '#FB923C', label: '#C2410C' },
    green: { bg: '#F0FDF4', border: '#4ADE80', label: '#15803D' },
  };

  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        right,
        backgroundColor: 'rgba(248, 250, 252, 0.97)',
        border: '2px solid #93C5FD',
        borderRadius: 20,
        padding: '18px 20px',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.42)',
        fontVariantNumeric: 'tabular-nums',
        display: 'flex',
        flexDirection: 'column',
        gap: 13,
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 800, color: '#0369A1' }}>
          {title}
        </span>
        <span
          style={{
            backgroundColor: '#E0F2FE',
            color: '#0369A1',
            border: '1.5px solid #38BDF8',
            borderRadius: 10,
            padding: '4px 12px',
            fontFamily: FONT_MONO,
            fontSize: 23,
            fontWeight: 800,
          }}
        >
          {badge}
        </span>
      </div>

      {rows.slice(0, Math.max(0, visibleSteps)).map((row, idx) => {
        const c = palette[row.tone];
        return (
          <div
            key={idx}
            style={{
              backgroundColor: c.bg,
              border: `1.6px solid ${c.border}`,
              borderRadius: 12,
              padding: '11px 14px',
            }}
          >
            <div style={{ fontFamily: FONT_SANS, fontSize: 18, fontWeight: 800, color: c.label }}>
              {row.label}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 800,
                color: '#0F172A',
                marginTop: 4,
              }}
            >
              {row.expression}{' '}
              {row.resultChip && (
                <span
                  style={{
                    backgroundColor: '#DCFCE7',
                    color: '#15803D',
                    padding: '2px 10px',
                    borderRadius: 8,
                  }}
                >
                  {row.resultChip}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CleanOutlinedSubtitle({
  lines,
  bottom = 350,
}: {
  lines: LineTiming[];
  bottom?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = frame / fps;

  const activeLine = lines.find((ln) => {
    if (!ln.words.length) return false;
    const first = ln.words[0].startSec;
    const last = ln.words[ln.words.length - 1].endSec;
    return now >= first - 0.05 && now <= last + 0.22;
  });

  if (!activeLine) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 140,
        bottom,
        textAlign: 'center',
        pointerEvents: 'none',
        zIndex: 55,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '8px 18px',
          fontFamily: FONT_SANS,
          fontSize: 44,
          fontWeight: 900,
          lineHeight: 1.2,
          letterSpacing: -0.3,
        }}
      >
        {activeLine.words.map((w, idx) => {
          const isActive = now >= w.startSec - 0.02 && now <= w.endSec + 0.06;
          return (
            <span
              key={`${idx}-${w.word}`}
              style={{
                color: isActive ? '#FACC15' : '#FFFFFF',
                transform: isActive ? 'scale(1.03)' : 'scale(1)',
                display: 'inline-block',
                textShadow:
                  '-3px -3px 0 #071224, 3px -3px 0 #071224, -3px 3px 0 #071224, 3px 3px 0 #071224, 0 5px 14px rgba(0,0,0,0.88)',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
}
