import { withCut } from 'film-edit/Cut';
import { Hype, CUES, LEN, SCENES, check } from './Hype';
import { C, FPS, H, HOUSE, W } from './kit';
export const made = { title: 'Hype video', component: Hype, fps: FPS, length: LEN, width: W, height: H, background: C.dark, scenes: SCENES, voice: [], cues: CUES, song: HOUSE, check };
export const film = withCut(made);
