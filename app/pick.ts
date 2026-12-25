// Finds what is under the pointer inside the film, front to back.
export type Box = { x: number; y: number; w: number; h: number };
/** how an editable text looks now. size is in the text's own pixels, spacing in em; scaleThen = the size edit it already had */
export type TextInfo = { key: string; fixed: boolean; lock?: 'box' | 'logo'; size: number; scaleThen?: number; weight: number; color: string; spacing: number; line: number };
export type Item = { text?: TextInfo; kind: 'text' | 'image' | 'drawing' | 'shape'; label: string; source: string | null; box: Box; values: Record<string, string> };

const hasOwnText = (el: Element) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
const visibility = (el: Element, stop: Element) => { let o = 1; for (let e: Element | null = el; e && e !== stop; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
/** animated words and letters are separate spans: go up to the whole line */
const wholeText = (el: Element) => {
  let e = el.closest('[data-pieces]') ?? el;   // letters that move one after another
  while (getComputedStyle(e).display === 'inline' && e.parentElement && [...e.parentElement.children].every((c) => c.tagName === 'SPAN')) e = e.parentElement;
  return e;
};
const textInfo = (el: Element, s: CSSStyleDeclaration, scaleOf: (key: string) => number | undefined): TextInfo | undefined => {
  const { text: key, fixed, lock } = (el as HTMLElement).dataset;
  if (!key) return undefined;
  const size = parseFloat(s.fontSize);
  return { key, fixed: fixed !== undefined, lock: lock as TextInfo['lock'], size, scaleThen: scaleOf(key), weight: Number(s.fontWeight), color: s.color, spacing: (parseFloat(s.letterSpacing) || 0) / size, line: (parseFloat(s.lineHeight) || size * 1.2) / size };
};
/** where a text is now, after an edit moved or resized it: the copy nearest to where it was */
export const findText = (stage: HTMLElement, filmWidth: number, key: string, near: Box): { box: Box; outside: boolean } | null => {
  const area = stage.getBoundingClientRect(), scale = area.width / filmWidth, filmHeight = area.height / scale;
  const all = [...stage.querySelectorAll(`[data-text="${CSS.escape(key)}"]`)].filter((e) => visibility(e, stage) >= 0.05).map((e) => {
    const range = document.createRange(); range.selectNodeContents(e);   // the words themselves, not the wide box they may sit in
    const words = range.getBoundingClientRect(), r = e.getBoundingClientRect();
    return { box: { x: (r.left - area.left) / scale, y: (r.top - area.top) / scale, w: r.width / scale, h: r.height / scale }, words };
  });
  const far = ({ box: b }: { box: Box }) => Math.hypot(b.x + b.w / 2 - near.x - near.w / 2, b.y + b.h / 2 - near.y - near.h / 2);
  const hit = all.sort((a, b) => far(a) - far(b))[0];
  if (!hit) return null;
  const { words: w } = hit, left = (w.left - area.left) / scale, top = (w.top - area.top) / scale;
  return { box: hit.box, outside: left < -1 || top < -1 || left + w.width / scale > filmWidth + 1 || top + w.height / scale > filmHeight + 1 };
};
const isClear = (color: string) => color === 'transparent' || /, 0\)$/.test(color);
const kindOf = (el: Element, s: CSSStyleDeclaration): Item['kind'] | null => {
  if (hasOwnText(el)) return 'text';
  if (['IMG', 'VIDEO', 'CANVAS'].includes(el.tagName)) return 'image';
  if (el.tagName === 'svg') return 'drawing';
  if (el instanceof SVGElement) return null;
  return !isClear(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || parseFloat(s.borderTopWidth) > 0 ? 'shape' : null;
};
const LABEL = { image: 'Image', drawing: 'Drawing', shape: 'Shape' };

export const pickAt = (stage: HTMLElement, filmWidth: number, filmHeight: number, x: number, y: number, scaleOf: (key: string) => number | undefined): Item[] => {
  const many = stage.classList.contains('is-picking'); stage.classList.add('is-picking');   // lets clicks reach layers the film marks as not clickable
  const hits = document.elementsFromPoint(x, y).filter((e) => stage.contains(e) && e !== stage);
  if (!many) stage.classList.remove('is-picking');
  const area = stage.getBoundingClientRect(), scale = area.width / filmWidth;
  const items: Item[] = [], seen = new Set<Element>();
  for (const hit of hits) {
    const s0 = getComputedStyle(hit), kind = kindOf(hit, s0);
    if (!kind || !hit.closest('[data-src]')) continue;
    const el = kind === 'text' ? wholeText(hit) : hit, s = getComputedStyle(el), shown = visibility(el, stage), r = el.getBoundingClientRect();
    if (seen.has(el) || shown < 0.05) continue;
    seen.add(el);
    const left = Math.max(0, (r.left - area.left) / scale), top = Math.max(0, (r.top - area.top) / scale);
    const box = { x: Math.round(left), y: Math.round(top), w: Math.round(Math.min(filmWidth, (r.right - area.left) / scale) - left), h: Math.round(Math.min(filmHeight, (r.bottom - area.top) / scale) - top) };
    if (box.w * box.h > 0.97 * filmWidth * filmHeight) break;   // the film's background: that is a note on the whole frame
    const text = el.textContent!.replace(/\s+/g, ' ').trim();
    items.push({
      kind, box, text: kind === 'text' ? textInfo(el, s, scaleOf) : undefined, source: el.closest('[data-src]')!.getAttribute('data-src'),
      label: kind === 'text' ? text : LABEL[kind],
      values: kind === 'text'
        ? { font: s.fontFamily, size: s.fontSize, weight: s.fontWeight, color: s.color, letterSpacing: s.letterSpacing, lineHeight: s.lineHeight, opacity: shown.toFixed(2) }
        : { background: s.backgroundColor, ...(s.backgroundImage !== 'none' && { backgroundImage: s.backgroundImage.slice(0, 300) }), radius: s.borderRadius, shadow: s.boxShadow, opacity: shown.toFixed(2),
          ...(el instanceof HTMLImageElement && { file: decodeURIComponent(new URL(el.src).pathname) }) },
    });
    if (kind === 'shape' && shown > 0.95 && /^rgb\(/.test(s.backgroundColor)) break;   // solid: nothing behind it can be seen
  }
  // text and pictures before the shapes they sit on, small shapes before big ones
  const rank = (i: Item) => (i.kind === 'shape' ? i.box.w * i.box.h : 0);
  return items.sort((a, b) => rank(a) - rank(b));
};
/** every item in the picture, from top to bottom, found by looking under a grid of points and under each text */
export const everything = (stage: HTMLElement, under: (x: number, y: number) => Item[]) => {
  const r = stage.getBoundingClientRect(), points = [...stage.querySelectorAll('[data-text]')].filter((e) => visibility(e, stage) >= 0.05).map((e) => { const t = document.createRange(); t.selectNodeContents(e); const b = t.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
  for (let y = 0.5; y < 9; y++) for (let x = 0.5; x < 16; x++) points.push([r.left + (x / 16) * r.width, r.top + (y / 9) * r.height]);
  const found = new Map<string, Item>(); stage.classList.add('is-picking');
  for (const [x, y] of points) if (x > r.left && x < r.right && y > r.top && y < r.bottom) { const i = under(x, y)[0]; if (i) found.set(`${i.box.x}/${i.box.y}/${i.label}`, i); }
  stage.classList.remove('is-picking'); return [...found.values()].sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);
};
