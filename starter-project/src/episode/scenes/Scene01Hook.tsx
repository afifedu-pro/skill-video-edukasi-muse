import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, move } from '../../components/ThreeHelpers';
import { MicroCallout, MiniTelemetryGauge, OpenCanvasHeader } from '../../components/MicroHUD';
import { episodeCamera, EpisodeStage } from '../stage/EpisodeStage';

export const Scene01Hook: React.FC<{ beats: number[]; durationInFrames: number }> = ({
  beats,
  durationInFrames,
}) => {
  const f = useCurrentFrame();
  const b1 = beats[1] ?? 90;
  const b2 = beats[2] ?? 185;

  const progress = move(f, 0, durationInFrames - 12);
  const pressLevel = ease(move(f, 16, b2 - 10));
  const cam = episodeCamera('hook-wide', progress);
  const headerAlpha = 1 - ease(move(f, durationInFrames - 20, durationInFrames - 3));

  return (
    <>
      <EpisodeStage
        frame={f}
        view="hook-wide"
        world="grounded"
        progress={progress}
        level={pressLevel}
        xray={0}
      />
      <OpenCanvasHeader
        kicker="Paradoks mekanika fluida"
        headline={f < b2 ? 'Tekan satu tangan,' : 'Kok bisa gaya'}
        accent={f < b2 ? 'baja berat terangkat!' : 'berlipat ganda?'}
        dark={false}
        opacity={headerAlpha}
      />
      <MicroCallout
        camera={cam}
        point3D={[-1.45, 2.35, 0.15]}
        boxAt={[245, 1280]}
        title="PISTON KECIL"
        detail="tekanan 1 tangan"
        dotColor="#38BDF8"
        opacity={headerAlpha}
      />
      {f >= b1 && (
        <MicroCallout
          camera={cam}
          point3D={[1.35, 2.85, 0.25]}
          boxAt={[785, 1280]}
          title="BEBAN BAJA"
          detail="terangkat stabil"
          dotColor="#F97316"
          opacity={ease(move(f, b1, b1 + 14)) * headerAlpha}
        />
      )}
      {f >= b2 && (
        <MiniTelemetryGauge
          valueText="10×"
          label="Lipat Gaya"
          fraction={0.85}
          accent="#EA580C"
          top={475}
          left={72}
          opacity={ease(move(f, b2, b2 + 12)) * headerAlpha}
        />
      )}
    </>
  );
};
