import { withCut } from 'film-edit/Cut';
import { CUES, Empty, LEN, SCENES } from './Empty';
import { C, FPS, H, SILENT, W } from './kit';
export const made = { title: 'Empty video', component: Empty, fps: FPS, length: LEN, width: W, height: H, background: C.paper, scenes: SCENES, voice: [], cues: CUES, song: SILENT, check: () => null };
export const film = withCut(made);
