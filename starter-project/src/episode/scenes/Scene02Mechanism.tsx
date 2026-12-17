import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, mix, move } from '../../components/ThreeHelpers';
import {
  MicroCallout,
  MicroPill,
  MiniTelemetryGauge,
  ModeledBadge,
  MythFactBadge,
  OpenCanvasHeader,
  ScanWipeOverlay,
} from '../../components/MicroHUD';
import { episodeCamera, EpisodeStage } from '../stage/EpisodeStage';

export const Scene02Mechanism: React.FC<{ beats: number[]; durationInFrames: number }> = ({
  beats,
  durationInFrames,
}) => {
  const f = useCurrentFrame();
  const b1 = beats[1] ?? 180;
  const b2 = beats[2] ?? 310;
  const b3 = beats[3] ?? 450;

  const inXray = f >= b1;
  const view = inXray ? 'bp-xray-detail' : 'bp-overview';
  const progress = inXray ? move(f, b1, durationInFrames - 12) : move(f, 0, b1);
  const xray = ease(move(f, b1, b1 + 26));
  const level = inXray ? mix(0.15, 0.92, ease(move(f, b2, durationInFrames - 28))) : 0.15;
  const flowPhase = f >= b2 ? ease(move(f, b2, b2 + 18)) : 0;
  const cam = episodeCamera(view, progress);

  return (
    <>
      <EpisodeStage
        frame={f}
        view={view}
        world="blueprint"
        progress={progress}
        level={level}
        xray={xray}
        phase={flowPhase}
      />
      <ScanWipeOverlay progress={move(f, 0, 18)} />
      {inXray && <ModeledBadge top={186} left={72} />}

      <OpenCanvasHeader
        kicker={inXray ? 'Mode X-Ray · Hukum Pascal' : 'Meluruskan salah paham'}
        headline={!inXray ? 'Bukan menciptakan' : f < b3 ? 'Tekanan fluida' : 'Penampang luas,'}
        accent={!inXray ? 'energi baru!' : f < b3 ? 'sama ke segala arah' : 'gaya ikut berlipat!'}
        dark
      />

      {!inXray ? (
        <MythFactBadge
          mythText="Cairan menciptakan energi tambahan"
          factText="Tekanan diteruskan sama ke penampang luas"
          flipProgress={move(f, 18, b1 - 22)}
          top={468}
        />
      ) : (
        <>
          <MiniTelemetryGauge
            valueText="20 N/cm²"
            label="Tekanan Sama"
            fraction={0.67}
            accent="#38BDF8"
            top={468}
            left={72}
          />
          <MicroCallout
            camera={cam}
            point3D={[0.0, 0.56, 0.22]}
            boxAt={[310, 1255]}
            title="FLUIDA TERTUTUP"
            detail="teruskan tekanan merata"
            dotColor="#FACC15"
            opacity={ease(move(f, b2, b2 + 15))}
          />
          {f >= b3 && (
            <MicroPill top={1315} accent="#22C55E">
              Luas <span style={{ color: '#4ADE80' }}>10× lebih besar</span> → Gaya angkat{' '}
              <span style={{ color: '#FACC15' }}>10× lebih kuat</span>
            </MicroPill>
          )}
        </>
      )}
    </>
  );
};
