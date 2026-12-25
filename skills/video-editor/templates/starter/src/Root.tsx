import React from 'react';
import { Composition } from 'remotion';
import { Film, FPS, LEN } from './Film';
import { SceneFilm, FPS as SFPS, LEN as SLEN } from './SceneFilm';
// 16:9 default; for 9:16 set width 1080, height 1920 and re-check type sizes (×1.4).
// Film = one continuous take (default). SceneFilm = scene-based (hype/montage, opt-in).
export const Root: React.FC = () => (<>
  <Composition id="Film" component={Film} durationInFrames={LEN} fps={FPS} width={1920} height={1080} />
  <Composition id="SceneFilm" component={SceneFilm} durationInFrames={SLEN} fps={SFPS} width={1920} height={1080} />
</>);
