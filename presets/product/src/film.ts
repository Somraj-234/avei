import { withCut } from 'film-edit/Cut';
import { CUES, LEN, Product, SCENES, check } from './Product';
import { C, FPS, H, CALM, W } from './kit';
export const made = { title: 'Product video', component: Product, fps: FPS, length: LEN, width: W, height: H, background: C.paper, scenes: SCENES, voice: [], cues: CUES, song: CALM, check };
export const film = withCut(made);
