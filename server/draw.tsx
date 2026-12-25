/* The page that draws a film for an export (see draw.mjs). It draws every frame straight into a canvas and packs it there. No screenshots.
   shortcut: drawElementImage is a Chrome feature behind a flag; when it is missing or fails, the export uses Remotion's own drawing. */
import React, { createRef, useImperativeHandle, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Internals as I } from 'remotion';
import { film } from 'current-film';

type Any = any;   // Remotion's inside parts have no public types
const page = window as Any, { width: W, height: H, fps, length, component: Film } = film, goTo = createRef<(f: number) => void>(), sounds = createRef<{ collectAssets: () => unknown[] }>();
const Time: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [frame, set] = useState(0); useImperativeHandle(goTo, () => (f) => flushSync(() => set(f)));
  const Roots = I.RemotionRootContexts as Any;
  return <Roots audioContextMode="suspend-when-idle" audioEnabled videoEnabled logLevel="info" numberOfAudioTags={0} audioLatencyHint="interactive" previewSampleRate={48000} frameState={{ Film: frame }}>{children}</Roots>;
};
const within = (P: Any, value: unknown, children: React.ReactNode) => <P.Provider value={value}>{children}</P.Provider>, size = { durationInFrames: length, fps, height: H, width: W };
const canvas = document.createElement('canvas') as Any, box = document.createElement('div'), place = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;`;
canvas.layoutSubtree = true; canvas.setAttribute('content', 'drawable'); canvas.style.cssText = place; box.setAttribute('drawable', ''); box.style.cssText = `${place}display:flex;flex-direction:column`;
canvas.append(box); document.body.append(canvas);
flushSync(() => createRoot(box, { onUncaughtError: (e) => { page.remotion_cancelledError = String(e); } }).render(within(I.RenderResourceManagerContext, I.makeRenderResourceManager(), within(I.RemotionEnvironmentContext, { isStudio: false, isRendering: true, isPlayer: false, isReadOnlyStudio: false, isClientSideRendering: false },
  within(I.CompositionManager, { compositions: [{ id: 'Film', component: Film, order: null, defaultProps: {}, folderName: null, parentFolderName: null, schema: null, calculateMetadata: null, ...size }], canvasContent: { type: 'composition', compositionId: 'Film' }, currentAssetMetadata: null, folders: [],
    currentCompositionMetadata: { props: {}, ...size, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null, defaultPixelFormat: null, defaultProResProfile: null, defaultSampleRate: null } },
  <I.RenderAssetManagerProvider collectAssets={sounds as Any}><Time>{within(I.CanUseRemotionHooks, true, <Film />)}</Time></I.RenderAssetManagerProvider>)))));

const turn = new MessageChannel(), waiting: (() => void)[] = []; turn.port1.onmessage = () => waiting.shift()!();
const soon = () => new Promise<void>((r) => { waiting.push(r); turn.port2.postMessage(0); });   // setTimeout waits 4 ms or more each time
const ready = async () => { while (page.remotion_renderReady === false || page.remotion_cancelledError) { if (page.remotion_cancelledError) throw new Error(page.remotion_cancelledError); await soon(); } };

// ---------------- what a frame looks like, as a short code ----------------
const code = (text: string) => {   // cyrb53
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
};
const rules = () => [...document.styleSheets].map((s) => { try { return [...s.cssRules].map((r) => r.cssText).join(''); } catch { return s.href ?? ''; } }).join('');
const show = async (f: number) => { goTo.current!(f); await ready(); };
/** goes through a part of the film without drawing: what every frame looks like, and its sounds. A frame without a code has a picture the page's code does not show */
page.look = async ([from, to]: [number, number]) => {
  const codes: (string | null)[] = [], heard: unknown[][] = [];
  await ready(); await document.fonts.ready; await soon(); await show(from ? 0 : length - 1); await soon();   // React shows the film a moment after its fonts are there; without this the first frame was sometimes looked at while still empty
  for (let f = from; f < to; f++) { await show(f); heard.push(sounds.current!.collectAssets()); codes.push(box.querySelector('canvas, video, iframe, object, embed') ? null : code(rules() + box.innerHTML)); if (f % 30 === 0) await soon(); }   // React stops after 50 changes in a row without a pause
  return JSON.stringify({ codes, heard });   // text: Playwright is slow with this many objects
};
/** draws seconds until the server has no more */
page.draw = async ({ scale, codes }: { scale: number; codes: (string | null)[] }) => {
  const w = Math.round(W * scale), h = Math.round(H * scale), each = Math.round(fps), ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  // willReadFrequently: the processor draws. The graphics chip is not faster here, and leaves thin lines at the edges of gradients
  if (typeof ctx.drawElementImage !== 'function') throw new Error('This Chrome cannot draw a page into a canvas');
  canvas.width = w; canvas.height = h;
  const post = async (to: string, body?: BodyInit) => { const r = await fetch(`${location.pathname}/${to}`, { method: 'POST', body }); if (!r.ok) throw new Error(await r.text()); return r.json(); };
  // each second is packed so lightly that ffmpeg cannot tell it from the drawing, and sent when its last frame is ready
  const parts: Record<number, Uint8Array[]> = {}, sent: Promise<unknown>[] = [], count = (second: number) => Math.min(each, length - second * each); let bad: unknown = null, drawn: string | null = null;
  const packer = new VideoEncoder({ error: (e) => { bad = e; }, output: (chunk) => {
    const second = Math.floor(Math.round((chunk.timestamp * fps) / 1e6) / each), all = (parts[second] ??= []), data = new Uint8Array(chunk.byteLength); chunk.copyTo(data); all.push(data);
    if (all.length === count(second)) { delete parts[second]; sent.push(post(`piece/${second}`, new Blob(all as BlobPart[])).catch((e) => { bad = e; })); }
  } });
  packer.configure({ codec: w * h > 2.1e6 ? 'avc1.640033' : 'avc1.64002a', width: w, height: h, framerate: fps, bitrate: Math.round(w * h * fps * 0.5), latencyMode: 'realtime', avc: { format: 'annexb' } });
  await ready();
  for (let second = await post('next'); second !== null; second = await post('next')) for (let i = 0; i < count(second); i++) {
    const f = second * each + i;
    if (codes[f] === null || codes[f] !== drawn) {   // the same as the picture that is there: not drawn again
      await show(f); if (f % 30 === 0) { sounds.current!.collectAssets(); await soon(); }
      await new Promise((ok, no) => { const late = setTimeout(() => no(new Error(`Frame ${f} was not drawn`)), 5000); canvas.addEventListener('paint', () => { clearTimeout(late); ok(0); }, { once: true }); canvas.requestPaint(); });
      ctx.drawElementImage(box, 0, 0, w, h); drawn = codes[f];
    }
    const picture = new VideoFrame(canvas, { timestamp: Math.round((f * 1e6) / fps), alpha: 'discard' }); packer.encode(picture, { keyFrame: i === 0 }); picture.close();
    while (packer.encodeQueueSize > 3 && !bad) await soon();
    if (bad) throw bad;
  }
  await packer.flush(); await Promise.all(sent); if (bad) throw bad;
};
page.filmSize = { width: W, height: H, fps, length }; page.drawReady = true;
