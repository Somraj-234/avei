import type { Edits } from './film';
import type { Item } from './pick';
export type Note = { id: number; status: 'open' | 'done'; frame: number; source?: number; scene?: string | null; text: string; item: Item | null; images: string[]; picture: string | null; pictureError?: string; reply: string | null; again?: boolean; createdAt: string };

export type ExportJob = { film: string; quality: 'full' | 'draft'; state: 'preparing' | 'drawing' | 'sound' | 'done' | 'failed' | 'stopped'; progress: number; startedAt: number; seconds?: number; file: string | null; error: string | null };
export type FilmList = { films: string[]; open: string; presets: { id: string; title: string; text: string; seconds: number; look: boolean; link?: boolean }[]; templates: { id: string; title: string; text: string; source: string | null }[] };
/** a video guide being made from a link. signIn = a window for signing in is open */
export type GuideState = { job: { state: 'working' | 'done' | 'failed' | 'stopped'; step: string; link: string; film: string | null; error: string | null } | null; signIn: boolean };
export type AgentState = { agent: string | null; film: string | null; canUndo: boolean; skill: string | null; job: { id: number; state: 'working' | 'done' | 'failed' | 'stopped'; step: string; error: string | null; changed: boolean } | null };
/** one message to the agent, with the notes that went along and what came of it */
export type Turn = { id: number; at: string; state: 'working' | 'done' | 'failed' | 'stopped'; text: string; images: string[]; notes: { id: number; text: string }[]; answers: Record<string, string>; reply: string; error: string | null; model?: string; seconds?: number; changed?: boolean; undone?: boolean };
export type Models = { models: { id: string; real: string; name: string; text: string; old: boolean; efforts: string[] }[]; model: string; effort: string | null };
export type SettingsState = { provider: string | null; providers: { id: string; name: string; get: string; then: string; url: string; installed: boolean }[]; skills: { path: string; name: string }[]; chosen: string[]; access: Access };
/** what the agent may do on this computer */
export type Access = 'film' | 'web' | 'full';
export type Need = { id: string; name: string; why: string; required: boolean; ok: boolean; command?: string; url?: string };
export type LibraryItem = { id: string; kind: 'page' | 'image' | 'sound' | 'video' | 'font' | 'file' | 'link' | 'text'; title: string; text?: string; group: string; path?: string; url?: string; font?: { letters: string; weight: number }; template?: string; source?: string | null };
/** what adding a template gave: it is there, or the repository has more skills and one must be chosen */
export type Added = { added?: string; choose?: { path: string; title: string; text: string }[] };
export type Card = { id: string; type: 'note' | 'prompt' | 'reference' | 'image' | 'sound' | 'scene'; x: number; y: number; title?: string; text?: string; src?: string };
export type BoardData = { cards: Card[]; links: [string, string][] };

const call = async <T,>(method: string, url: string, body?: unknown): Promise<T> => {
  const res = await fetch(url, { method, body: body === undefined ? undefined : JSON.stringify(body) })
    .catch(() => { throw new Error('The editor is not running. Start "Open editor" again. Your text is still here.'); });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
};
export const api = {
  list: () => call<Note[]>('GET', '/api/notes'),
  add: (n: { frame: number; source: number; scene: string; text: string; item: Item | null; images: string[] }) => call<Note>('POST', '/api/notes', n),
  change: (id: number, c: Partial<Pick<Note, 'text' | 'status'>>) => call<Note>('PATCH', `/api/notes/${id}`, c),
  saveEdits: (e: Edits) => call<Edits>('PUT', '/api/edits', e),
  edits: () => call<Edits>('GET', '/api/edits'),
  backgrounds: () => call<string[]>('GET', '/api/backgrounds'),
  addBackground: (image: string) => call<{ file: string }>('POST', '/api/backgrounds', { image }),
  sounds: () => call<string[]>('GET', '/api/sounds'),
  addSound: (name: string, data: string) => call<{ file: string }>('POST', '/api/sounds', { name, data }),
  exportState: () => call<ExportJob | null>('GET', '/api/export'),
  startExport: (quality: string) => call<ExportJob>('POST', '/api/export', { quality }),
  stopExport: () => call<object>('DELETE', '/api/export'),
  saveFrame: (frame: number) => call<{ file: string }>('POST', '/api/frame', { frame }),
  show: (file: string) => call<object>('POST', '/api/show', { file }),
  agent: () => call<AgentState>('GET', '/api/agent'),
  chat: () => call<Turn[]>('GET', '/api/chat'),
  models: () => call<Models>('GET', '/api/agent/models'),
  chooseModel: (model: string, effort: string | null) => call<Models>('PUT', '/api/agent/models', { model, effort }),
  sendToAgent: (text: string, images: string[] = []) => call<AgentState>('POST', '/api/agent', { text, images }),
  stopAgent: () => call<object>('DELETE', '/api/agent'),
  undoAgent: () => call<object>('POST', '/api/agent/undo', {}),
  settings: () => call<SettingsState>('GET', '/api/settings'),
  saveSettings: (more: { provider?: string; skills?: string[]; access?: Access }) => call<SettingsState>('PUT', '/api/settings', more),
  needs: (again?: boolean) => (again ? call<{ needs: Need[]; ready: boolean }>('POST', '/api/needs/check') : call<{ needs: Need[]; ready: boolean }>('GET', '/api/needs')),
  films: () => call<FilmList>('GET', '/api/films'),
  openFilm: (name: string) => call<object>('POST', '/api/films/open', { name }),
  deleteFilm: (name: string) => call<FilmList>('DELETE', '/api/films', { name }),
  newFilm: (title: string, preset: string) => call<object>('POST', '/api/films', { title, preset }),
  addTemplate: (from: string, folder?: string) => call<Added>('POST', '/api/templates', { from, folder }),
  removeTemplate: (id: string) => call<object>('DELETE', '/api/templates', { id }),
  guide: () => call<GuideState>('GET', '/api/guide'),
  makeGuide: (link: string, show: string, save: boolean) => call<GuideState>('POST', '/api/guide', { link, show, save }),
  stopGuide: () => call<GuideState>('DELETE', '/api/guide'),
  signIn: (link: string) => call<GuideState>('POST', '/api/guide/sign-in', { link }),
  library: (tab: string) => call<LibraryItem[]>('GET', `/api/library/${tab}`),
  board: () => call<BoardData>('GET', '/api/board'),
  saveBoard: (b: BoardData) => call<object>('PUT', '/api/board', b),
  addBoardImage: (image: string) => call<{ src: string }>('POST', '/api/board', { image }),
  engines: () => call<{ earshot: boolean; elevenlabs: boolean }>('GET', '/api/make-sound'),
  makeSound: (what: object) => call<{ id: string; name: string; also: string[]; missing: string[] }>('POST', '/api/make-sound', what),
  keepSound: (id: string, name: string) => call<{ file: string }>('POST', '/api/keep-sound', { id, name }),
  remove: (id: number) => call<object>('DELETE', `/api/notes/${id}`),
};
export const readImage = (file: File) => new Promise<string>((done, fail) => {
  const r = new FileReader(); r.onload = () => done(r.result as string); r.onerror = () => fail(new Error('That file could not be read.')); r.readAsDataURL(file);
});
/** download managers such as IDM grab every address that ends in .mp3 or .mp4; the server reads ~mp3 as .mp3 */
export const plainUrl = (url: string) => url.replace(/\.(mp3|wav|m4a|ogg|mp4|webm|mov)$/i, '~$1');
export const clock = (frame: number, fps: number) => { const s = Math.floor((frame / fps) * 10 + 1e-6) / 10; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };
