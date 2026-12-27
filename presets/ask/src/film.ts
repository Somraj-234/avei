import { withCut } from 'film-edit/Cut';
import { check, CUES, LEN, SCENES, Ask } from './Ask';
import { FPS, H, CALM, W } from './kit';
export const made = { title: 'Ask video', component: Ask, fps: FPS, length: LEN, width: W, height: H, background: '#f4f6f9', scenes: SCENES, voice: [], cues: CUES, song: CALM, check };
export const film = withCut(made);
