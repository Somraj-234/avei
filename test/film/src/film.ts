import { withCut } from 'film-edit/Cut';
import { CUES, LEN, Sample, SCENES, VOICE, check } from './Sample';
import { C, CALM, FPS, H, W } from './kit';
export const made = { title: 'Sample', component: Sample, fps: FPS, length: LEN, width: W, height: H, background: C.paper, scenes: SCENES, voice: VOICE, cues: CUES, song: CALM, check };
export const film = withCut(made);
