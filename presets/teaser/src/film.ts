import { withCut } from 'film-edit/Cut';
import { Teaser, CUES, LEN, SCENES, check } from './Teaser';
import { C, FPS, H, CALM, W } from './kit';
export const made = { title: 'Teaser', component: Teaser, fps: FPS, length: LEN, width: W, height: H, background: C.paper, scenes: SCENES, voice: [], cues: CUES, song: CALM, check };
export const film = withCut(made);
