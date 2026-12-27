import { withCut } from 'film-edit/Cut';
import { check, CUES, LEN, SCENES, Identity } from './Identity';
import { FPS, H, CALM, W } from './kit';
export const made = { title: 'Identity video', component: Identity, fps: FPS, length: LEN, width: W, height: H, background: '#fbfbfa', scenes: SCENES, voice: [], cues: CUES, song: CALM, check };
export const film = withCut(made);
