/* Edits made in the film editor, applied while the film draws. The preview and the real render both go through here.
   A text is known by its original wording, so an edit survives changes to the film's code and reaches every place that shows the text. */
import saved from 'film-edits';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { Children, Fragment, isValidElement } from 'react';
import { Animated } from './Anim';
import { FONTS, loadFilmFont } from './fonts';

/** kind: how a text comes in (or moves all the time: float, pulse, sway). start = the frame of the film as made where the text first shows; delay in seconds; each = letters or words one after another */
export type Anim = { kind: 'fade' | 'slide' | 'grow' | 'blur' | 'wipe' | 'turn' | 'float' | 'pulse' | 'sway'; start?: number; delay?: number; speed?: number; amount?: number; way?: 'up' | 'down' | 'left' | 'right'; each?: 'letter' | 'word';
  ease?: 'smooth' | 'even' | 'linear' | 'bounce' | [number, number, number, number] };
/** scale = size against the original (1 = same), spacing in em, x/y in the film's pixels */
export type TextEdit = { text?: string; scale?: number; weight?: number; font?: string; color?: string; spacing?: number; line?: number; x?: number; y?: number; anims?: Anim[] };
/** size, opacity and speed: 1 = normal; x/y in the film's pixels; image = a file in public/backgrounds */
export type Backdrop = { color?: string; image?: string; fit?: 'cover' | 'contain' | 'tile'; size?: number; opacity?: number; blur?: number; x?: number; y?: number; move?: 'zoom' | 'drift'; moveSpeed?: number; moveAngle?: number;
  pattern?: 'soft' | 'waves' | 'dots' | 'grid' | 'lines'; patternColor?: string; patternOpacity?: number; patternSize?: number; patternSpeed?: number; patternAngle?: number };
/** volume: 1 = as the film has it. file = a path in the film's public folder. shift, start and fades are in seconds */
export type CueEdit = { volume?: number; off?: boolean; file?: string; speed?: number; shift?: number };
export type LineEdit = { volume?: number; off?: boolean; file?: string; seconds?: number };
export type AudioEdit = { music?: { volume?: number; off?: boolean; file?: string; start?: number; fadeIn?: number; fadeOut?: number; duck?: number }; voice?: { volume?: number; off?: boolean };
  effects?: { volume?: number; off?: boolean; typing?: number }; lines?: Record<string, LineEdit>; cues?: Record<string, CueEdit> };
/** enter: how this scene takes over from the one before; none = a straight cut. seconds = how long that takes */
export type SceneEdit = { off?: boolean; enter?: 'fade' | 'white' | 'push' | 'slide' | 'wipe' | 'zoom' | 'blur'; way?: 'left' | 'right' | 'up' | 'down'; seconds?: number };
export type ScenesEdit = { order?: string[]; set?: Record<string, SceneEdit> };
/** backgrounds: "film" for the whole film, "scene:<name>" for one scene */
export type Edits = { texts: Record<string, TextEdit>; backgrounds?: Record<string, Backdrop>; audio?: AudioEdit; scenes?: ScenesEdit };
/** the editor puts its unsaved edits here; a render has only the saved file */
const edits = (): Edits => (globalThis as { __filmEdits?: Edits }).__filmEdits ?? (saved as Edits);

export const audio = () => edits().audio ?? {};
const NO_SCENES: ScenesEdit = {};
export const scenesEdit = () => edits().scenes ?? NO_SCENES;
export const backgrounds = () => edits().backgrounds ?? {};

const originals = new Map<string, string>();
/** texts the film measures or types out: new wording needs the film to start again */
export const scripted = new Set<string>();
/** wrap a text the film measures, splits or types, so all of its timing and layout uses the edited wording */
export const t = (original: string): string => {
  const now = edits().texts[original]?.text ?? original;
  scripted.add(original); originals.set(now, original);
  return now;
};
export const styleOf = (text: string): TextEdit => edits().texts[originals.get(text) ?? text] ?? {};
for (const e of Object.values(edits().texts)) if (e.font) loadFilmFont(e.font);

const isWords = (s: string) => /[\p{L}\p{N}]/u.test(s);
/** direct = plain text children only, so the wording can be swapped here */
const textOf = (children: ReactNode): { text: string; direct: boolean } | null => {
  let text = '', direct = true, parts = 0, ok = true;
  Children.forEach(children, (c) => {
    if (c == null || typeof c === 'boolean') return;
    if (typeof c === 'string' || typeof c === 'number') { text += c; parts++; return; }
    if (!isValidElement(c)) { ok = false; return; }
    if (c.type === 'br') { direct = false; text += ' '; return; }
    const inner = c.type === 'span' || c.type === Fragment ? textOf((c as ReactElement<{ children?: ReactNode }>).props.children) : null;
    direct = false; parts++;
    if (inner) text += inner.text; else ok = false;
  });
  // one element inside another with the same words: only the inner one is the text
  return ok && isWords(text) && (direct || parts > 1) ? { text: text.replace(/\s+/g, ' ').trim(), direct } : null;
};

type Props = { children?: ReactNode; style?: CSSProperties; 'data-text'?: string; [k: string]: unknown };
const NOT_HTML = new Set(['text', 'tspan', 'title', 'style', 'script']);
export const applyEdit = (type: unknown, props: Props): Props => {
  if (typeof type !== 'string' || props.children == null || NOT_HTML.has(type)) return props;
  const given = props['data-text'], found = given === undefined ? textOf(props.children) : { text: given, direct: false };
  if (!found) return props;
  const key = originals.get(found.text) ?? found.text, e = edits().texts[key], next: Props = { ...props, 'data-text': key };
  if (!found.direct && !scripted.has(key)) next['data-fixed'] = '';
  if (!e) return next;
  if (found.direct && e.text !== undefined && !scripted.has(key)) next.children = e.text;
  const s: CSSProperties = { ...props.style };
  if (e.scale !== undefined) s.fontSize = typeof s.fontSize === 'number' ? s.fontSize * e.scale : `${e.scale}em`;
  if (e.weight !== undefined) s.fontWeight = e.weight;
  if (e.font !== undefined) { loadFilmFont(e.font); s.fontFamily = `"${e.font}"`; }
  if (e.color !== undefined) s.color = e.color;
  if (e.spacing !== undefined) s.letterSpacing = `${e.spacing}em`;
  if (e.line !== undefined) s.lineHeight = e.line;
  if (e.x || e.y) s.translate = `${e.x ?? 0}px ${e.y ?? 0}px`;
  if (e.text?.includes('\n')) s.whiteSpace = 'pre-line';
  next.style = s;
  return next;
};
/** the tag to draw: a text with animations gets them around it */
export const typeOf = (type: unknown, props: Props): { type: unknown; props: Props } => {
  const next = applyEdit(type, props), key = next['data-text'], anims = key === undefined || typeof type !== 'string' ? undefined : edits().texts[key]?.anims;
  return anims?.length ? { type: Animated, props: { ...next, as: type, anims } } : { type, props: next };
};
export { FONTS };
