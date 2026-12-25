"""One status card for a film job: who is doing what, and how much is done. Every agent updates the same card.
usage:
  python board.py <job> init "Film title" "id|agent|task" "id|agent|task" ...
  python board.py <job> set <id> <0-100|done|doing|blocked|todo> ["short note"]
  python board.py <job> add "id|agent|task"
  python board.py <job> show
Writes <job>/crew.json (state) and <job>/BOARD.html (the card; it reloads itself every 5 s in a browser).
Prints a checkbox list. `python board.py --test` runs the self-check.
"""
import html, json, os, sys, tempfile, time

MARK = {'done': '[x]', 'doing': '[~]', 'blocked': '[!]', 'todo': '[ ]'}

def overall(tasks):
    return round(sum(t['pct'] for t in tasks) / len(tasks)) if tasks else 0

def parse(spec):
    parts = [p.strip() for p in spec.split('|')]
    if len(parts) != 3 or not all(parts):
        sys.exit(f'bad task "{spec}": use "id|agent|task"')
    return dict(zip(('id', 'agent', 'task'), parts), state='todo', pct=0, note='')

def apply(t, value, note=None):
    if value in MARK:
        t['state'] = value
        t['pct'] = {'done': 100, 'todo': 0}.get(value, (t['pct'] if t['pct'] < 100 else 50) or (5 if value == 'doing' else 0))
    elif value.isdigit() and int(value) <= 100:
        t['pct'] = int(value)
        t['state'] = 'done' if t['pct'] == 100 else 'doing' if t['pct'] else 'todo'
    else:
        sys.exit(f'bad value "{value}": 0-100 or {"/".join(MARK)}')
    if note is not None:
        t['note'] = note

def text(d):
    n = overall(d['tasks'])
    rows = [f"{MARK[t['state']]} {t['agent']}: {t['task']} ({t['pct']}%)" + (f" - {t['note']}" if t['note'] else '') for t in d['tasks']]
    return '\n'.join([f"{d['title']}  {'#' * (n // 5)}{'.' * (20 - n // 5)} {n}%"] + rows)

def card(d):
    e, n = html.escape, overall(d['tasks'])
    ico = {'done': '&#10003;', 'doing': '', 'blocked': '!', 'todo': ''}
    rows = ''.join(f'''<li class="{t['state']}"><span class="box" aria-label="{t['state']}">{ico[t['state']]}</span><div><b>{e(t['agent'])}</b> {e(t['task'])}
<div class="note">{e(t['note'])}</div></div><span class="n">{t['pct']}%</span></li>''' for t in d['tasks'])
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>{e(d['title'])}</title><script>if(location.protocol==="file:")setTimeout(()=>location.reload(),5000)</script><style>
:root{{--ac:var(--primary,#1f5eff);--mu:var(--muted-foreground,#667085);--bd:var(--border,#d9dce1)}}
body{{font:14px/1.45 var(--font-sans,system-ui,sans-serif);max-width:720px;margin:0 auto;color:var(--foreground,#16181d)}}
.top{{display:flex;justify-content:space-between;font-weight:600;font-size:15px}} .bar{{height:6px;border-radius:3px;background:var(--bd);margin:8px 0 10px}}
.bar i{{display:block;height:100%;border-radius:3px;background:var(--ac);width:{n}%}} ul{{list-style:none;margin:0;padding:0}}
li{{display:grid;grid-template-columns:20px 1fr auto;gap:10px;padding:7px 0;border-top:1px solid var(--bd)}} b{{font-weight:600;margin-right:4px}}
.box{{width:16px;height:16px;margin-top:2px;border:1.5px solid var(--mu);border-radius:4px;font:700 11px/16px sans-serif;text-align:center}}
.done .box{{background:var(--ac);border-color:var(--ac);color:var(--background,#fff)}} .doing .box{{border-color:var(--ac);background:linear-gradient(90deg,var(--ac) 50%,transparent 50%)}}
.blocked .box{{border-color:var(--destructive,#c62828);color:var(--destructive,#c62828)}} .note,.n{{color:var(--mu);font-size:12.5px}} .n{{font-variant-numeric:tabular-nums}}
</style></head><body><div class="top"><span>{e(d['title'])}</span><span>{n}%</span></div><div class="bar"><i></i></div><ul>{rows}</ul></body></html>'''

def write(path, body):
    with open(path + '.tmp', 'w', encoding='utf-8') as f:
        f.write(body)
    os.replace(path + '.tmp', path)

def main(a):
    if len(a) < 2:
        sys.exit(__doc__)
    job, cmd, rest = a[0], a[1], a[2:]
    os.makedirs(job, exist_ok=True)
    state, lock = os.path.join(job, 'crew.json'), os.path.join(job, '.crew.lock')
    for _ in range(100):  # agents run in parallel and share this file
        try:
            os.close(os.open(lock, os.O_CREAT | os.O_EXCL)); break
        except (FileExistsError, PermissionError):
            time.sleep(0.05)
    else:
        sys.exit(f'{lock} is held; delete it if no agent is running')
    try:
        if cmd == 'init':
            if os.path.exists(state):
                sys.exit(f'{state} exists: use add / set')
            if not rest:
                sys.exit(__doc__)
            d = {'title': rest[0], 'tasks': [parse(x) for x in rest[1:]]}
        else:
            if not os.path.exists(state):
                sys.exit(f'no board in {job}: run init first')
            with open(state, encoding='utf-8') as f:
                d = json.load(f)
        if cmd == 'add':
            d['tasks'] += [parse(x) for x in rest]
        elif cmd == 'set':
            if len(rest) < 2:
                sys.exit(__doc__)
            t = next((t for t in d['tasks'] if t['id'] == rest[0]), None) or sys.exit(f'no task "{rest[0]}"')
            apply(t, rest[1], rest[2] if len(rest) > 2 else None)
        elif cmd not in ('init', 'show'):
            sys.exit(__doc__)
        ids = [t['id'] for t in d['tasks']]
        if len(ids) != len(set(ids)):
            sys.exit('task ids must be unique')
        if cmd != 'show':
            write(state, json.dumps(d, indent=1, ensure_ascii=False))
            write(os.path.join(job, 'BOARD.html'), card(d))
        print(text(d))
    finally:
        os.remove(lock)

def test():
    import subprocess
    with tempfile.TemporaryDirectory() as job:
        run = lambda *x: subprocess.Popen([sys.executable, __file__, job, *x], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        assert run('init', 'T', *[f'{i}|a{i}|task {i}' for i in range(8)]).wait() == 0
        ps = [run('set', str(i), 'done') for i in range(8)]  # parallel writers must not lose updates
        assert all(p.wait() == 0 for p in ps)
        with open(os.path.join(job, 'crew.json'), encoding='utf-8') as f:
            assert overall(json.load(f)['tasks']) == 100
        assert run('set', 'x', 'done').wait() and run('set', '1', '101').wait() and run('init', 'T').wait()
    print('ok')

if __name__ == '__main__':
    test() if sys.argv[1:] == ['--test'] else main(sys.argv[1:])
