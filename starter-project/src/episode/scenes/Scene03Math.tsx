import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, mix, move } from '../../components/ThreeHelpers';
import { OpenCanvasHeader, StepMathCard, type MathStepRow } from '../../components/MicroHUD';
import { EpisodeStage } from '../stage/EpisodeStage';

const HYDRO_STEPS: MathStepRow[] = [
  {
    label: '1. Piston kecil (A₁ = 5 cm²)',
    expression: 'F₁ = 100 N pada luas 5 cm²',
    tone: 'blue',
  },
  {
    label: '2. Hitung tekanan fluida (P = F₁ ÷ A₁)',
    expression: '100 N ÷ 5 cm² =',
    resultChip: '20 N/cm²',
    tone: 'orange',
  },
  {
    label: '3. Gaya di piston besar (A₂ = 50 cm²)',
    expression: '20 × 50 cm² =',
    resultChip: '1.000 N',
    tone: 'green',
  },
];

export const Scene03Math: React.FC<{ beats: number[]; durationInFrames: number }> = ({
  beats,
  durationInFrames,
}) => {
  const f = useCurrentFrame();
  const b1 = beats[1] ?? 190;
  const b2 = beats[2] ?? 340;

  const progress = move(f, 0, durationInFrames - 12);
  const level = mix(0.25, 0.9, ease(move(f, b1, b2 + 40)));
  const visibleSteps = f < b1 ? 1 : f < b2 ? 2 : 3;

  return (
    <>
      <EpisodeStage
        frame={f}
        view="bp-math"
        world="blueprint"
        progress={progress}
        level={level}
        xray={0.85}
        phase={0.8}
      />
      <OpenCanvasHeader
        kicker="Contoh hitung bertahap"
        headline="Gaya 100 N jadi"
        accent="1.000 Newton!"
        dark
      />
      <StepMathCard
        title="HUKUM PASCAL"
        badge="F₁/A₁ = F₂/A₂"
        rows={HYDRO_STEPS}
        visibleSteps={visibleSteps}
        top={525}
        left={435}
        right={84}
      />
    </>
  );
};
