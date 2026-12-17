import React, { Fragment } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { AfifEduMorphOverlay } from '../components/AfifEduMorphOverlay';
import { CleanOutlinedSubtitle, FONT_SANS, type LineTiming } from '../components/MicroHUD';
import { ease, move } from '../components/ThreeHelpers';
import { Scene01Hook } from './scenes/Scene01Hook';
import { Scene01BBumper } from './scenes/Scene01BBumper';
import { Scene02Mechanism } from './scenes/Scene02Mechanism';
import { Scene03Math } from './scenes/Scene03Math';
import { Scene04Quiz } from './scenes/Scene04Quiz';
import storyboard from './storyboard.json';
import timing from './vo-timings.json';

export const episodeMeta = {
  ...storyboard.meta,
  durationInFrames: timing.durationInFrames,
};

const { fps, transitionFrames } = episodeMeta;
const entries = timing.scenes;

function renderSceneByIndex(index: number) {
  const entry = entries[index];
  const beats = entry.beatFrames;
  const dur = entry.durationInFrames;

  switch (index) {
    case 0:
      return <Scene01Hook beats={beats} durationInFrames={dur} />;
    case 1:
      return (
        <Scene01BBumper
          durationInFrames={dur}
          topicTitle={storyboard.brand.topicCardTitle}
          chips={storyboard.brand.topicChips}
        />
      );
    case 2:
      return <Scene02Mechanism beats={beats} durationInFrames={dur} />;
    case 3:
      return <Scene03Math beats={beats} durationInFrames={dur} />;
    default:
      return <Scene04Quiz beats={beats} durationInFrames={dur} />;
  }
}

function SceneAudioAndSubtitle({ index }: { index: number }) {
  const entry = entries[index];
  const sfxList = (storyboard.scenes[index]?.sfx ?? []) as Array<{
    atSec: number;
    file?: string;
    volume?: number;
  }>;

  return (
    <>
      {timing.audioReady && (
        <Sequence from={entry.audioLeadInFrames}>
          <Audio src={staticFile(entry.audioFile)} />
        </Sequence>
      )}
      {sfxList.map(
        (sfx, i) =>
          sfx.file && (
            <Sequence key={`${index}-sfx-${i}`} from={Math.round(sfx.atSec * fps)} durationInFrames={36}>
              <Audio src={staticFile(sfx.file)} volume={sfx.volume ?? 0.28} />
            </Sequence>
          )
      )}
      <CleanOutlinedSubtitle lines={entry.lines as LineTiming[]} bottom={350} />
    </>
  );
}

export const VideoMain: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const fadeOut = ease(move(f, durationInFrames - 22, durationInFrames - 1));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#08162B',
        fontFamily: FONT_SANS,
        fontVariantNumeric: 'tabular-nums',
        overflow: 'hidden',
      }}
    >
      <Audio
        src={staticFile(storyboard.audio.bgmFile)}
        loop
        volume={(fr) =>
          storyboard.audio.bgmVolume *
          Math.min(
            ease(move(fr, 0, 24)),
            1 - ease(move(fr, durationInFrames - 48, durationInFrames))
          )
        }
      />

      <TransitionSeries>
        {entries.map((entry, index) => (
          <Fragment key={entry.id}>
            {index > 0 && (
              <TransitionSeries.Transition
                presentation={fade()}
                timing={linearTiming({ durationInFrames: transitionFrames })}
              />
            )}
            <TransitionSeries.Sequence
              durationInFrames={entry.durationInFrames}
              name={storyboard.scenes[index]?.title ?? entry.id}
            >
              <AbsoluteFill>
                {renderSceneByIndex(index)}
                <SceneAudioAndSubtitle index={index} />
              </AbsoluteFill>
            </TransitionSeries.Sequence>
          </Fragment>
        ))}
      </TransitionSeries>

      <AfifEduMorphOverlay
        breakStart={entries[1]?.startFrame ?? 270}
        afterBreakStart={entries[2]?.startFrame ?? 430}
        sceneStarts={entries.map((s) => s.startFrame)}
        right={140}
      />

      {fadeOut > 0 && (
        <AbsoluteFill style={{ backgroundColor: '#08162B', opacity: fadeOut, zIndex: 70 }} />
      )}
    </AbsoluteFill>
  );
};
