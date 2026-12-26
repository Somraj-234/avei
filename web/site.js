// The website's only script. Every page works as plain HTML without it; this adds the editor in the hero, copying, sound, and finding the real editor.
const $ = (s, from = document) => from.querySelector(s), $$ = (s, from = document) => [...from.querySelectorAll(s)];
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');

const current = (e, on) => { if (on) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); };

// ---------------- light or dark; the editor uses the same name for it ----------------
const darkNow = () => (root.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
for (const b of $$('[data-theme-button]')) b.onclick = () => { const next = darkNow() ? 'light' : 'dark'; root.dataset.theme = next; try { localStorage.setItem('theme', next); } catch { /* not kept, still changed */ } };

// ---------------- copy ----------------
for (const b of $$('[data-copy]')) {
  const label = b.getAttribute('aria-label'); let timer;
  b.onclick = async () => {
    const ok = await navigator.clipboard.writeText(b.dataset.copy).then(() => true, () => false);
    if (!ok) { getSelection().selectAllChildren($('code', b.parentElement)); return; }   // then Ctrl + C works
    b.classList.add('is-copied'); b.setAttribute('aria-label', 'Copied'); clearTimeout(timer); timer = setTimeout(() => { b.classList.remove('is-copied'); b.setAttribute('aria-label', label); }, 1600);
  };
}

// ---------------- /editor/: the real editor, on the visitor's own computer ----------------
const finder = $('[data-finder]');
if (finder) {
  const EDITOR = `http://localhost:${Number(new URLSearchParams(location.search).get('port')) || 4600}`, title = $('h1', finder), say = $('[data-say]', finder), rest = $$('[data-missing],[data-again],[data-direct]', finder);
  const show = () => {
    const f = document.createElement('iframe'); f.className = 'real'; f.src = EDITOR; f.title = 'Film editor'; f.allow = 'fullscreen; autoplay; clipboard-write; local-network-access; loopback-network';
    // the editor says hello from inside the frame. An older one does not, or may not be shown here at all: then the way out appears
    const late = setTimeout(() => { root.classList.add('is-silent'); say.textContent = 'The editor is running. If you do not see it, open it in this tab, or update it with git pull.'; }, 6000);
    addEventListener('message', (e) => { if (e.source === f.contentWindow && e.data === 'film-editor') { clearTimeout(late); root.classList.remove('is-silent'); } });
    title.textContent = 'Opening the editor'; $('[data-direct]', finder).hidden = false; document.body.append(f); root.classList.add('is-editor'); f.focus();
  };
  const look = async () => {
    title.textContent = 'Looking for the editor'; say.textContent = 'If your browser asks to reach apps on this computer, allow it.'; finder.classList.add('is-looking'); for (const p of rest) p.hidden = true;
    // "no-cors": this page only learns that something answered, never what it said. A minute, so there is time to allow it
    const found = await fetch(`${EDITOR}/api/hello`, { mode: 'no-cors', cache: 'no-store', targetAddressSpace: 'loopback', signal: AbortSignal.timeout(60000) }).then(() => true, () => false);
    finder.classList.remove('is-looking'); if (found) return show();
    title.textContent = 'It is not running yet'; say.textContent = 'AVEI runs on your own computer. Get it with these commands. If you have it already, start it and try again.'; for (const p of rest) p.hidden = false;
  };
  $('[data-direct]', finder).href = EDITOR; $('[data-again]', finder).onclick = look; look();
}

// ---------------- pictures that draw themselves each time they come into view ----------------
const rewind = (e, to = 0) => { for (const a of e.getAnimations({ subtree: true })) if (a.animationName) a.currentTime = to; };
const seen = new IntersectionObserver((all) => { for (const { target: e, isIntersecting, intersectionRatio } of all) {
  if (intersectionRatio >= 0.35) e.classList.add('is-seen');
  else if (!isIntersecting && e.classList.contains('is-seen')) { e.classList.remove('is-seen'); rewind(e); }   // out of sight, so nobody sees it jump back
} }, { threshold: [0, 0.35] });
for (const e of $$('[data-see]')) seen.observe(e);

// ---------------- the sound ----------------
const hear = $('[data-hear]');
if (hear) { let sound; hear.onclick = () => { sound ??= new Audio(hear.dataset.hear); sound.volume = 0.7; sound.currentTime = 0; sound.play().then(() => rewind(hear.closest('[data-see]'), 950), () => {}); }; }   // 950: the words stay, the bars play again

// ---------------- the video and the short pieces ----------------
const video = $('[data-video]');
if (video) {
  const marks = $$('[data-chapter]');
  for (const m of marks) m.onclick = () => { video.currentTime = Number(m.dataset.chapter); video.play().catch(() => {}); };   // paused again before it began is fine
  video.ontimeupdate = () => { const now = marks.findLast((m) => Number(m.dataset.chapter) <= video.currentTime + 0.1); for (const m of marks) current(m, m === now); };
}
for (const b of $$('[data-clip]')) {
  const clip = $('video', b), play = () => clip.play().catch(() => {});
  if (matchMedia('(hover: hover)').matches && !still.matches) { b.onpointerenter = play; b.onpointerleave = () => clip.pause(); }
  b.onclick = (e) => { if (clip.paused) play(); else if (e.detail === 0 || !matchMedia('(hover: hover)').matches) clip.pause(); };   // with a mouse it already plays
  b.onblur = () => clip.pause();
}

// ---------------- the ball in the export post: a frame is a function of its number ----------------
const slide = $('[data-ball]');
if (slide) {
  const say = $('output', slide.parentElement), ball = $('.ball-stage i', slide.parentElement);
  const show = () => { const f = Number(slide.value), k = f / 60; ball.style.left = `calc(${k} * (100% - 32px))`; ball.style.translate = `0 ${-90 * Math.abs(Math.sin(k * Math.PI * 2))}px`; say.textContent = `frame ${f}\nx = ${Math.round(k * 500)}`; };
  slide.oninput = show; show();
}

// ---------------- docs and long posts: the part you are reading, in the list at the side ----------------
const list = $('.docs nav ul');
if (list) {
  const links = $$('a', list), heads = links.map((a) => $(a.hash)); let asked = false, last;
  const mark = () => {
    asked = false; const now = links[Math.max(0, heads.findLastIndex((h) => h.getBoundingClientRect().top < 120))]; if (now === last) return;
    last = now; for (const a of links) current(a, a === now);
    const a = now.getBoundingClientRect(), l = list.getBoundingClientRect(); if (a.top < l.top) list.scrollTop += a.top - l.top; else if (a.bottom > l.bottom) list.scrollTop += a.bottom - l.bottom;   // in a low window the list scrolls too
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(mark); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); mark();
}

// ---------------- the timeline of this page ----------------
const reel = $('[data-reel]');
if (reel) {
  const links = $$('a', reel), parts = links.map((a) => $(a.hash));
  const measure = () => { const end = root.scrollHeight - innerHeight, from = parts.map((p, i) => (i ? Math.min(end, p.getBoundingClientRect().top + scrollY - 72) : 0)); links.forEach((a, i) => { a.style.flexGrow = Math.max(0.01, ((from[i + 1] ?? end) - from[i]) / end); }); };
  new ResizeObserver(measure).observe(document.body);
  new IntersectionObserver(([e]) => reel.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe($('[data-mini]'));
  let asked = false; const move = () => { asked = false; reel.style.setProperty('--at', Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight))); };
  addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(move); } }, { passive: true }); move();
}

// ---------------- the small editor in the hero ----------------
const mini = $('[data-mini]');
if (mini) {
  const LEN = 12, SCENES = [0, 3, 6, 9.5], stage = $('.stage', mini), film = $('.film', mini), scrub = $('[data-scrub]', mini), chosen = $('[data-chosen]', mini), form = $('[data-form]', mini), item = (id) => $(`[data-item="${id}"]`, film);
  const ITEMS = { title: { name: 'Title', at: 2, controls: ['text', 'size'] }, ask: { name: 'Request', at: 5.2, controls: ['text'] }, caption: { name: 'Caption', at: 8.6, controls: ['text', 'size'] }, end: { name: 'Name', at: 11.5, controls: ['text', 'size'] }, dot: { name: 'Dot', at: 2, controls: ['colour'] }, back: { name: 'Background', at: 2, controls: ['back'] } };
  const FULL = { title: 104, ask: 38, caption: 40, end: 120 }, WIDE = { title: 1120, ask: 460, caption: 1100, end: 1080 };
  let state = { text: Object.fromEntries(Object.keys(FULL).map((k) => [k, item(k).textContent])), size: { title: 100, ask: 100, caption: 100, end: 100 }, colour: '#0e5ae3', back: '#f3f5f0' }, past = [], pick = null, playing = !still.matches, inView = false;

  // the film's own clock is its animations: they are read, never copied
  const anims = () => mini.getAnimations({ subtree: true }).filter((a) => a.animationName?.startsWith('f-')), clock = () => anims().find((a) => a.animationName === 'f-head');
  const now = () => ((clock()?.currentTime ?? 0) / 1000) % LEN;
  const seek = (t) => { for (const a of anims()) a.currentTime = Math.min(t, LEN - 0.001) * 1000; label(); frame(); };
  const label = () => { const t = now(); $('[data-time]', mini).textContent = `0:${t.toFixed(1).padStart(4, '0')}`; if (document.activeElement !== scrub || playing) scrub.value = t; scrub.setAttribute('aria-valuetext', `${t.toFixed(1)} seconds`); const n = SCENES.findLastIndex((s) => t >= s - 0.001); $$('[data-go]', mini).forEach((b, i) => { current(b, i === n); if (i === n) $('[data-scene]', mini).textContent = b.textContent; }); };
  const run = () => { mini.classList.toggle('is-still', !(playing && inView)); $('[data-play]', mini).setAttribute('aria-label', playing ? 'Pause' : 'Play'); mini.classList.toggle('is-playing', playing); };
  const play = (on) => { playing = on; if (on) choose(null); run(); label(); };

  // the blue line around what is chosen
  const frame = () => { chosen.hidden = !pick; if (!pick) return; const s = stage.getBoundingClientRect(), r = item(pick).getBoundingClientRect(), gap = pick === 'back' ? -3 : 6; Object.assign(chosen.style, { left: `${r.left - s.left - gap}px`, top: `${r.top - s.top - gap}px`, width: `${r.width + 2 * gap}px`, height: `${r.height + 2 * gap}px` }); };
  const draw = () => {
    for (const k of Object.keys(FULL)) { const e = item(k); e.textContent = state.text[k] || ' '; const full = FULL[k] * state.size[k] / 100; e.style.fontSize = `${full}px`; const w = e.getComputedTextLength(); if (w > WIDE[k]) e.style.fontSize = `${full * WIDE[k] / w}px`; }
    film.style.setProperty('--dot', state.colour); film.style.setProperty('--back', state.back); film.style.setProperty('--ink', state.back === '#161614' ? '#f3f3f0' : '#16181a');
    for (const [k, name] of [['title', '--title-end'], ['end', '--end-end']]) film.style.setProperty(name, `${640 + item(k).getComputedTextLength() / 2 + 18}px`);
    $('[data-undo]', mini).disabled = !past.length; frame();
  };
  const fill = () => { const c = form.elements; if (pick in FULL) { c.text.value = state.text[pick]; c.size.value = state.size[pick]; } c.colour.value = state.colour; c.back.value = state.back; };
  const change = (next, key) => { if (!key || past.at(-1)?.key !== key) past.push({ key, state }); state = { ...state, ...next }; draw(); };   // one undo for one stay in a field
  const tab = (name) => { for (const t of ['edit', 'chat']) { const on = t === name, b = $(`#tab-${t}`); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(`#panel-${t}`).hidden = !on; } };
  const choose = (id) => {
    pick = id; form.hidden = !id; $('[data-none]', mini).hidden = !!id; if (past.length) past.at(-1).key = null;
    if (id) { $('[data-form-name]', mini).textContent = ITEMS[id].name; for (const e of $$('[data-for]', form)) e.hidden = !ITEMS[id].controls.includes(e.dataset.for); fill(); }
    frame();
  };
  const select = (id, here) => { tab('edit'); playing = false; run(); if (!here) seek(ITEMS[id].at); choose(id); label(); };

  film.onclick = (e) => { const id = e.target.closest('[data-item]')?.dataset.item; if (id) select(id, true); };
  for (const b of $$('[data-pick]', mini)) b.onclick = () => { select(b.dataset.pick); form.elements[{ dot: 'colour', back: 'back' }[pick] ?? 'text'].focus?.(); };
  $('[data-back]', mini).onclick = () => { const last = pick; choose(null); $(`[data-pick="${last}"]`, mini).focus(); };
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = (e) => { const { name, value } = e.target; change(name === 'text' || name === 'size' ? { [name]: { ...state[name], [pick]: name === 'size' ? Number(value) : value } } : { [name]: value }, `${pick}-${name}`); };
  $('[data-undo]', mini).onclick = () => { state = past.pop().state; draw(); if (pick) fill(); };
  $('[data-play]', mini).onclick = () => play(!playing);
  scrub.oninput = () => { playing = false; run(); seek(Number(scrub.value)); };
  for (const b of $$('[data-go]', mini)) b.onclick = () => seek(Number(b.dataset.go));
  const tabs = $$('[role=tab]', mini); for (const b of tabs) { b.onclick = () => tab(b.id.slice(4)); b.onkeydown = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const other = tabs.find((t) => t !== b); other.click(); other.focus(); } }; }

  // three requests this page can answer by itself
  const ANSWERS = { dot: ['The dot is orange in every scene, and so is the line it draws.', () => ({ colour: '#f0531c' })], night: ['The background is dark, and the words are light so you can read them.', () => ({ back: '#161614' })], loud: ['The title is 30% larger. It still fits the frame.', () => ({ size: { ...state.size, title: 130 } })] };
  const talk = $('[data-talk]', mini), say = (text, name) => { const p = document.createElement('p'); p.className = name; p.textContent = text; talk.append(p); talk.scrollTop = talk.scrollHeight; return p; };
  let count = 0;
  for (const b of $$('[data-ask]', mini)) b.onclick = () => {
    const all = $$('[data-ask]', mini); for (const o of all) o.disabled = true;   // one request at a time
    const t = now(), pin = document.createElement('i'); count += 1; pin.textContent = count; pin.style.setProperty('--at', `${(t / LEN) * 100}%`); $('[data-notes]', mini).append(pin);
    say(b.textContent, 'mine'); const wait = say('Working on it', 'is-working');
    setTimeout(() => { const [text, next] = ANSWERS[b.dataset.ask]; change(next()); wait.className = 'theirs'; wait.textContent = text; talk.scrollTop = talk.scrollHeight; for (const o of all) o.disabled = o === b || o.dataset.done === '1'; b.dataset.done = '1'; if (b === document.activeElement || document.activeElement === document.body) all.find((o) => !o.disabled)?.focus({ preventScroll: true }); if (!playing) { seek(b.dataset.ask === 'loud' ? 2 : now()); } }, 1100);
  };

  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (!inView && playing) seek(0); run(); }).observe(stage);
  new ResizeObserver(frame).observe(stage);
  setInterval(() => { if (playing && inView && !document.hidden) label(); }, 100);
  document.fonts.ready.then(() => { draw(); if (still.matches) seek(2); run(); });
}

// ---------------- Vercel Web Analytics: only the host has this file, so not on your own computer ----------------
if (!['localhost', '127.0.0.1'].includes(location.hostname)) { const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.append(s); }
