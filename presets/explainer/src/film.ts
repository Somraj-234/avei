import { withCut } from 'film-edit/Cut';
import { Explainer, CUES, LEN, SCENES, check } from './Explainer';
import { C, FPS, H, CALM, W } from './kit';
export const made = { title: 'Explainer', component: Explainer, fps: FPS, length: LEN, width: W, height: H, background: C.paper, scenes: SCENES, voice: [], cues: CUES, song: CALM, check };
export const film = withCut(made);
