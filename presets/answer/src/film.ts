import { withCut } from 'film-edit/Cut';
import { check, CUES, LEN, SCENES, Answer } from './Answer';
import { FPS, H, CALM, W } from './kit';
export const made = { title: 'Answer video', component: Answer, fps: FPS, length: LEN, width: W, height: H, background: '#ffffff', scenes: SCENES, voice: [], cues: CUES, song: CALM, check };
export const film = withCut(made);
