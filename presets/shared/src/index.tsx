import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { film } from './film';
registerRoot(() => <Composition id="Film" component={film.component} durationInFrames={film.length} fps={film.fps} width={film.width} height={film.height} />);
