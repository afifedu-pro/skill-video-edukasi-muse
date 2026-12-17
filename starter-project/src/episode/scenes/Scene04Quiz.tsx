import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, move } from '../../components/ThreeHelpers';
import { FONT_MONO, MicroPill, OpenCanvasHeader, ScanWipeOverlay } from '../../components/MicroHUD';
import { EpisodeStage } from '../stage/EpisodeStage';

export const Scene04Quiz: React.FC<{ beats: number[]; durationInFrames: number }> = ({
  beats,
  durationInFrames,
}) => {
  const f = useCurrentFrame();
  const b1 = beats[1] ?? 58;
  const b2 = beats[2] ?? 245;
  const progress = move(f, 0, durationInFrames);

  return (
    <>
      <EpisodeStage
        frame={f}
        view="quiz-table"
        world="grounded"
        progress={progress}
        level={0.48}
        xray={0.35}
      />
      <ScanWipeOverlay progress={move(f, 0, 18)} />
      <OpenCanvasHeader
        kicker="Tantangan Afif Edu"
        headline="Jarak naik piston"
        accent="lebih jauh atau pendek?"
        dark={false}
      />

      {f >= b1 && (
        <div
          style={{
            position: 'absolute',
            top: 460,
            left: 72,
            right: 140,
            display: 'flex',
            gap: 18,
            opacity: ease(move(f, b1, b1 + 14)),
            pointerEvents: 'none',
          }}
        >
          {[
            { tag: 'OPSI A', label: 'Lebih Jauh', border: '#38BDF8', color: '#7DD3FC' },
            { tag: 'OPSI B', label: 'Lebih Pendek', border: '#F97316', color: '#FDBA74' },
          ].map((opt) => (
            <div
              key={opt.tag}
              style={{
                flex: 1,
                backgroundColor: 'rgba(10, 24, 48, 0.94)',
                border: `2.5px solid ${opt.border}`,
                borderRadius: 18,
                padding: '15px 12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 19, fontWeight: 800, color: opt.color }}>
                {opt.tag}
              </div>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 32,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  marginTop: 4,
                }}
              >
                {opt.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {f >= b2 && (
        <MicroPill top={1290} accent="#FACC15" bg="rgba(10, 24, 48, 0.95)">
          <div style={{ textAlign: 'center' }}>Tulis jawaban & alasanmu di kolom komentar!</div>
        </MicroPill>
      )}
    </>
  );
};
