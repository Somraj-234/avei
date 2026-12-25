// Stands in for Claude Code in the tests: same input and output, no account, no cost.
import fs from 'node:fs';
if (process.argv.includes('--input-format')) { console.log(JSON.stringify({ type: 'control_response', response: { response: { models: [['default', 'real-1', 'Default'], ['one', 'real-1', 'One 1.0'], ['two', 'real-2', 'Two 2.0']].map(([value, resolvedModel, displayName]) => ({ value, resolvedModel, displayName, supportedEffortLevels: value === 'two' ? [] : ['low', 'high'] })) } } })); process.exit(0); }
let prompt = ''; for await (const d of process.stdin) prompt += d;
fs.appendFileSync(process.env.FAKE_LOG, `${JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd(), prompt })}\n`);
const say = (o) => console.log(JSON.stringify(o)), film = 'src/film.ts', code = () => fs.readFileSync(film, 'utf8'), name = (t) => fs.writeFileSync(film, code().replace(/title: "[^"]*"/, `title: ${JSON.stringify(t)}`));
say({ type: 'system', session_id: 'talk-1', model: 'real-1' }); say({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: 'src/film.ts' } }] } });
if (/WAIT/.test(prompt)) await new Promise((r) => setTimeout(r, 30000));
if (/does not build/.test(prompt)) fs.writeFileSync(film, code().replace('\n}}} broken', '')); else if (/BREAK/.test(prompt)) { name('Mended'); fs.appendFileSync(film, '\n}}} broken'); } else if (!/QUESTION/.test(prompt)) name('Changed by the agent');
const ids = [...prompt.matchAll(/^\{"id":(\d+)/gm)].map((m) => m[1]); if (ids.length) fs.writeFileSync('notes/replies.json', JSON.stringify(Object.fromEntries(ids.map((i) => [i, `Did note ${i}.`]))));
say(/FAIL/.test(prompt) ? { type: 'result', is_error: true, result: 'You are out of usage.', session_id: 'talk-1' } : { type: 'result', is_error: false, result: 'I changed the name.', session_id: 'talk-1' });
