import React from 'react';
import { cancelRender, Composition, continueRender, delayRender, staticFile } from 'remotion';
import { VideoMain, episodeMeta } from './episode/VideoMain';

if (typeof document !== 'undefined') {
  const families: Array<[string, string, string]> = [
    ['Plus Jakarta Sans', 'jakarta-latin.woff2', 'normal'],
    ['Plus Jakarta Sans', 'jakarta-italic-latin.woff2', 'italic'],
    ['JetBrains Mono', 'jetbrains-latin.woff2', 'normal'],
  ];
  const handle = delayRender('Memuat font lokal WOFF2');
  Promise.all(
    families.map(async ([family, file, style]) => {
      const face = new FontFace(family, `url("${staticFile('assets/fonts/' + file)}")`, {
        style,
        weight: '100 900',
      });
      document.fonts.add(await face.load());
    })
  )
    .then(() => continueRender(handle))
    .catch(cancelRender);
}

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={episodeMeta.compositionId}
      component={VideoMain}
      durationInFrames={episodeMeta.durationInFrames}
      fps={episodeMeta.fps}
      width={episodeMeta.width}
      height={episodeMeta.height}
    />
  );
};
