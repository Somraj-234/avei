// A video guide from a link: the made-up site of test/site, filmed with the stand-in agent. Nothing here leaves this computer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { begin, ROOT } from './start.mjs';
import { fakeAgent, openSite } from './site.mjs';

process.env.FILMS_DIR = path.join(ROOT, '.test-guide-unit'); const { address, changes, plan } = await import('../server/guide.mjs');
// addresses as people type them, and what is no web address
for (const [said, url] of [['example.com', 'https://example.com/'], [' localhost:3000/a ', 'http://localhost:3000/a'], ['127.0.0.1:80', 'http://127.0.0.1/'], ['http://a.test:81/x?y=1', 'http://a.test:81/x?y=1'], ['myapp:8080', 'https://myapp:8080/']]) assert.equal(address(said).href, url);
for (const bad of ['', 'hello', 'file:///c:/x', 'javascript:alert(1)', 'two words', null]) assert.throws(() => address(bad), /not a web address/, String(bad));
// what counts as changing the site
for (const [yes, ...r] of [[false, 'GET', 'https://a.b/delete'], [true, 'DELETE', 'https://a.b/x'], [true, 'POST', 'https://a.b/tasks'], [true, 'POST', 'https://a.b/search', '', true], [false, 'POST', 'https://a.b/api/search'], [false, 'POST', 'https://a.b/graphql', '{"query":"query { a }"}'], [true, 'POST', 'https://a.b/graphql', '{"query":"mutation { a }"}']]) assert.equal(changes(...r), yes, r.join(' '));
// the agent's answer: only known steps on things of the page, and nothing after a press
const list = [{ id: 0, kind: 'button', name: 'Go' }, { id: 1, kind: 'field', name: 'Name' }];
assert.equal(plan('no plan', list), null); assert.deepEqual(plan('{"steps":"x"}', list).steps, []);
assert.deepEqual(plan('Sure: {"steps":[{"do":"eval","say":"a"},{"do":"press","on":9,"say":"a"},{"do":"type","on":0,"text":"x","say":"a"},{"do":"type","on":1,"text":"x","say":"b"},{"do":"press","on":0,"say":"c"},{"do":"show","say":"d"}],"done":true}', list).steps.map((s) => [s.do, s.say]), [['type', 'b'], ['press', 'c']]);

const bin = path.join(ROOT, '.test-bin-guide'); fakeAgent(bin);
const site = await openSite(), { films, errors, page, call, load, json, end, button } = await begin(4686, { PATH: `${bin}${path.delimiter}${process.env.PATH}`, FAKE_GUIDE: process.env.FAKE_GUIDE ?? '' });
const until = async (state) => { for (let i = 0; i < 600; i++) { const { job } = (await call('/api/guide')).data; if (job.state === state) return job; assert.equal(job.state, 'working', job.error); await new Promise((r) => setTimeout(r, 100)); } throw new Error(`never ${state}`); };
try {
  await load();
  // 1. from the button to the open film, by the modal
  await button('New film').click(); await page.getByRole('button', { name: /^Video guide/ }).click(); assert.ok(await button('Make the guide').isDisabled());
  await page.getByLabel('Link', { exact: true }).fill('nothing'); await button('Make the guide').click(); await page.getByText('That is not a web address.').waitFor(); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/guide.png` });
  await page.getByLabel('Link', { exact: true }).fill(site.url); await button('Make the guide').click(); await page.locator('.guide progress').waitFor(); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/guide-working.png` });
  assert.equal((await call('/api/guide', 'POST', { link: site.url })).status, 409); assert.equal((await call('/api/films')).data.open, 'sample');   // a guide being made leaves the open film alone
  await page.waitForFunction(() => document.querySelector('h1')?.innerText.includes('How Tidy works'), null, { timeout: 60000 }); await page.waitForTimeout(800); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/guide-film.png` });
  // 2. every step is a scene; saving was held back, so that step is not in the film and the site got nothing
  const tour = json('how-tidy-works/src/tour.json'), said = tour.steps.map((s) => s.say); assert.deepEqual(said, ['See your whole week', 'Add a new task', 'Give it a name', 'Choose a day', 'Keep the rest for later', 'Find any task', 'Look at your goals', 'Follow every goal']);
  assert.deepEqual(site.saved, []); assert.deepEqual(await page.locator('.scene').evaluateAll((all) => all.map((e) => e.getAttribute('aria-label').slice(6))), ['Title', ...said, 'End']);
  assert.ok(tour.steps.every((s) => fs.existsSync(path.join(films, 'how-tidy-works/public/tour', s.still)))); assert.equal(tour.site, '');   // no "localhost" in the film
  // 3. a caption is changed like every other text
  await button('Scene Add a new task').click(); await page.waitForTimeout(500); assert.ok(await page.locator('.stage [data-text="Add a new task"]').count());
  // 4. what cannot work says why, and leaves no film behind
  for (const [link, why] of [[`${site.url}/broken`, /error \(500\)/], [`${site.url}/private`, /sign in/], ['localhost:4999', /Nothing answers/]]) { assert.equal((await call('/api/guide', 'POST', { link })).status, 202); assert.match((await until('failed')).error, why); }
  await call('/api/guide', 'POST', { link: site.url }); await call('/api/guide', 'DELETE'); await until('stopped'); assert.equal((await call('/api/guide', 'POST', { link: 'file:///c:/' })).status, 400); assert.equal((await call('/api/films', 'POST', { title: 'x', preset: 'guide' })).status, 400);
  assert.deepEqual((await call('/api/films')).data.films, ['how-tidy-works', 'sample']);
  // 5. signing in: done in a window of its own, and the guide then sees the site signed in
  assert.equal((await call('/api/guide/sign-in', 'POST', { link: `${site.url}/sign-in` })).status, 201); await page.waitForTimeout(2500);
  await call('/api/guide', 'POST', { link: `${site.url}/private` }); const job = await until('done'); assert.equal(job.film, 'how-tidy-works-2'); assert.equal((await call('/api/guide')).data.signIn, false);
  assert.deepEqual(errors, []);
} finally { await end(); site.close(); for (const d of [bin, process.env.FILMS_DIR]) fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); }
process.exit(0);
