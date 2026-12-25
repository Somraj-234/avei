import { withCut } from 'film-edit/Cut';
import { CUES, Guide, LEN, SCENES } from './Guide';
import { C, CALM, FPS, H, W } from './kit';
export const made = { title: 'Video guide', component: Guide, fps: FPS, length: LEN, width: W, height: H, background: C.paper, scenes: SCENES, voice: [], cues: CUES, song: CALM, check: () => null };
export const film = withCut(made);
