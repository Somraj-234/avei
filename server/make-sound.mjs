// Makes a sound from words: earshot (free, on this computer) or ElevenLabs (the user's own key; costs credits).
import { execFile, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { F, HttpError } from './films.mjs';

const TRIES = fs.mkdtempSync(path.join(os.tmpdir(), 'film-editor-sounds-'));   // tries live here; only a sound that is used goes into the film
process.on('exit', () => fs.rmSync(TRIES, { recursive: true, force: true }));
const EARSHOT = [process.env.EARSHOT, path.join(os.homedir(), '.local/bin/earshot.exe'), path.join(os.homedir(), '.local/bin/earshot')].find((f) => f && fs.existsSync(f));
const API = process.env.ELEVENLABS_URL ?? 'https://api.elevenlabs.io/v1', SARAH = 'EXAVITQu4vr4xnSDxMaL';
const key = () => {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  try { return /REG_\w+\s+(\S+)/.exec(execFileSync('reg', ['query', 'HKCU\\Environment', '/v', 'ELEVENLABS_API_KEY'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString())?.[1]; } catch { return undefined; }
};
export const engines = () => ({ earshot: Boolean(EARSHOT), elevenlabs: Boolean(key()) });
/** ElevenLabs credits: 1 a character for speech, about 40 a second for an effect */
export const creditsFor = ({ kind, text, seconds }) => (kind === 'voice' ? text.length : Math.ceil(seconds * 40));

let count = 0;
export const makeSound = async ({ engine, kind = 'effect', text, sound, seed = 0, seconds = 2, voice = SARAH, credits }) => {
  if (typeof text !== 'string' || !text.trim() || text.length > 1000) throw new HttpError(400, 'Write what you want to hear.');
  const id = `try-${++count}`, said = text.trim();
  if (engine === 'earshot') {
    if (!EARSHOT) throw new HttpError(400, 'Earshot is not installed on this computer.');
    if (sound !== undefined && !/^[\w-]+\/[\w-]+$/.test(sound)) throw new HttpError(400, 'Unknown sound.');
    const out = path.join(TRIES, `${id}.wav`);
    const { stdout } = await promisify(execFile)(EARSHOT, ['make', '--json', '--seed', String(Number(seed) || 0), '-o', out, ...(sound ? ['--sound', sound] : []), '--', said], { timeout: 60000, maxBuffer: 1 << 22 }).catch((e) => { throw new HttpError(422, String(e.stderr || e.stdout || e.message).trim().split('\n').pop().slice(0, 200)); });
    const r = JSON.parse(stdout);
    if (!fs.existsSync(out)) throw new HttpError(422, 'No sound was made. Try other words.');
    return { id: `${id}.wav`, name: r.sound ?? said, also: r.also ?? [], missing: r.not_in_sound ?? [] };
  }
  if (engine !== 'elevenlabs') throw new HttpError(400, 'Unknown sound maker.');
  if (!['voice', 'effect'].includes(kind) || !Number.isFinite(seconds) || seconds < 0.5 || seconds > 22 || !/^\w{10,40}$/.test(voice)) throw new HttpError(400, 'Those settings are not allowed.');
  const cost = creditsFor({ kind, text: said, seconds });
  if (credits !== cost) throw new HttpError(409, `This costs ${cost} credits. Confirm the cost first.`);   // nothing is spent without the user having seen this number
  const secret = key(); if (!secret) throw new HttpError(400, 'No ElevenLabs key on this computer.');
  const res = await fetch(kind === 'voice' ? `${API}/text-to-speech/${voice}?output_format=mp3_44100_128` : `${API}/sound-generation?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': secret, 'content-type': 'application/json' }, signal: AbortSignal.timeout(90000),
    body: JSON.stringify(kind === 'voice' ? { text: said, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0, use_speaker_boost: true } } : { text: said, duration_seconds: seconds, prompt_influence: 0.5 }) })
    .catch(() => { throw new HttpError(502, 'ElevenLabs could not be reached.'); });
  if (!res.ok) { const why = await res.json().catch(() => ({})); throw new HttpError(502, `ElevenLabs said no (${res.status}): ${String(why.detail?.message ?? why.detail ?? 'no reason given').slice(0, 200)}`); }
  fs.writeFileSync(path.join(TRIES, `${id}.mp3`), Buffer.from(await res.arrayBuffer()));
  return { id: `${id}.mp3`, name: said, also: [], missing: [] };
};
/** puts a try into the film's own sounds */
export const keepSound = ({ id, name }) => {
  const from = path.join(TRIES, String(id));
  if (!/^try-\d+\.(wav|mp3)$/.test(id) || !fs.existsSync(from)) throw new HttpError(404, 'That sound is gone. Make it again.');
  fs.mkdirSync(F.sounds, { recursive: true });
  const ext = path.extname(from), base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '') || 'sound';
  let file = `${base}${ext}`; for (let i = 2; fs.existsSync(path.join(F.sounds, file)); i++) file = `${base}-${i}${ext}`;
  fs.copyFileSync(from, path.join(F.sounds, file), fs.constants.COPYFILE_EXCL);
  return { file: `audio/${file}` };
};
export { TRIES };
