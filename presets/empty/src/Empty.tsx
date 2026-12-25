/* An empty film. Draw the scenes here with the parts of kit.tsx, and give every scene its start frame in SCENES. */
import React from 'react';
import { type Cue } from 'film-edit/Audio';
import { made } from './film';
import { FPS, makeComponent } from './kit';

export const LEN = 10 * FPS;
export const SCENES: [number, string][] = [[0, 'Scene 1']];
export const CUES: Cue[] = [];
const Scenes: React.FC = () => null;
export const Empty = makeComponent(() => made, Scenes);
