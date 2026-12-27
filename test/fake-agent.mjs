// Stands in for Claude Code in the tests: same input and output, no account, no cost.
import fs from 'node:fs';
if (process.argv.includes('--input-format')) { console.log(JSON.stringify({ type: 'control_response', response: { response: { models: [['default', 'real-1', 'Default'], ['one', 'real-1', 'One 1.0'], ['two', 'real-2', 'Two 2.0']].map(([value, resolvedModel, displayName]) => ({ value, resolvedModel, displayName, supportedEffortLevels: value === 'two' ? [] : ['low', 'high'] })) } } })); process.exit(0); }
let prompt = ''; for await (const d of process.stdin) prompt += d;
if (process.env.FAKE_LOG) fs.appendFileSync(process.env.FAKE_LOG, `${JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd(), prompt })}\n`);
if (/Answer with JSON only/.test(prompt) || /not readable/.test(prompt)) {   // it plans a guide to test/site
  const id = (kind, name) => { const m = [...prompt.matchAll(/^(\d+)\. (\w+) "([^"]*)"/gm)].find((x) => x[2] === kind && x[3].startsWith(name)); return m ? Number(m[1]) : null; }, n = Number(/The video has (\d+) steps/.exec(prompt)?.[1] ?? 0), show = process.env.FAKE_GUIDE ?? '';
  const answer = /Please sign in|"Sign in"/.test(prompt) ? { problem: 'The page asks to sign in.' } : id('button', 'Only what') !== null ? { steps: [{ do: 'close', on: id('button', 'Only what') }] }
    : n === 0 ? { title: 'How Tidy works', steps: [{ do: 'show', on: id('area', 'Week'), say: 'See your whole week', more: 'Every task has its own day.' }, { do: 'press', on: show === 'bad' ? id('button', 'Log out') : id('button', 'New task'), say: 'Add a new task', more: 'The button is at the top right.' }] }
    : show === 'bad' ? { steps: [{ do: 'press', on: id('link', 'Our blog'), say: 'Read the blog' }], done: true }
    : id('button', 'Add task') !== null && n === 2 ? { steps: [{ do: 'type', on: id('field', 'Name'), text: 'Call the printer', say: 'Give it a name', more: '' }, { do: 'type', on: id('list', 'Day'), text: 'Tuesday', say: 'Choose a day', more: '' }, { do: 'press', on: id('button', 'Add task'), say: 'Add it to your week', more: 'It is on its day at once.' }] }
    : id('button', 'Cancel') !== null ? { steps: [{ do: 'close', on: id('button', 'Cancel') }] }
    : id('button', 'New task') !== null && !/Look at your goals/.test(prompt) && n < 7 ? { steps: [{ do: 'show', on: id('area', 'For later'), say: 'Keep the rest for later', more: 'Tasks without a day wait under your week.' }, { do: 'type', on: id('field', 'Search'), text: 'page', say: 'Find any task', more: 'The week shows only what fits your words.' }, { do: 'press', on: id('button', 'Goals'), say: 'Look at your goals', more: 'See how far along you are.' }] }
    : { steps: [{ do: 'show', on: id('area', 'Goals'), say: 'Follow every goal', more: '' }], done: true };
  console.log(JSON.stringify({ type: 'result', is_error: false, result: `Here it is: ${JSON.stringify(answer)}`, session_id: 'guide-1' })); process.exit(0);
}
const say = (o) => console.log(JSON.stringify(o)), film = 'src/film.ts', code = () => fs.readFileSync(film, 'utf8'), name = (t) => fs.writeFileSync(film, code().replace(/title: "[^"]*"/, `title: ${JSON.stringify(t)}`));
say({ type: 'system', session_id: 'talk-1', model: 'real-1' }); say({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Edit', input: { file_path: 'src/film.ts' } }] } });
if (/WAIT/.test(prompt)) await new Promise((r) => setTimeout(r, 30000));
if (/does not build/.test(prompt)) fs.writeFileSync(film, code().replace('\n}}} broken', '')); else if (/BREAK/.test(prompt)) { name('Mended'); fs.appendFileSync(film, '\n}}} broken'); } else if (!/QUESTION/.test(prompt)) name('Changed by the agent');
const ids = [...prompt.matchAll(/^\{"id":(\d+)/gm)].map((m) => m[1]); if (ids.length) fs.writeFileSync('notes/replies.json', JSON.stringify(Object.fromEntries(ids.map((i) => [i, `Did note ${i}.`]))));
say(/FAIL/.test(prompt) ? { type: 'result', is_error: true, result: 'You are out of usage.', session_id: 'talk-1' } : { type: 'result', is_error: false, result: 'I changed the name.', session_id: 'talk-1' });
