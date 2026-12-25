// The made-up website the guide is tried on, and a stand-in for the user's agent. Also used for the preset's preview.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const HERE = import.meta.dirname;
/** serves test/site; saved = what the site was asked to save */
export const openSite = async (port = 0) => {
  const saved = [], server = http.createServer((req, res) => {
    if (req.method !== 'GET') { let body = ''; req.on('data', (d) => { body += d; }).on('end', () => { saved.push(body); res.end('{}'); }); return; }
    if (req.url === '/broken') { res.statusCode = 500; return res.end('no'); }
    if (req.url === '/sign-in') res.setHeader('set-cookie', 'signed=yes; path=/');   // gone when the window closes, like many real ones
    res.setHeader('content-type', 'text/html'); fs.createReadStream(path.join(HERE, 'site/index.html')).pipe(res);
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r)); return { url: `http://localhost:${server.address().port}`, saved, close: () => { server.closeAllConnections(); server.close(); } };
};
/** a folder with a "claude" in it that runs test/fake-agent.mjs; put it first in PATH */
export const fakeAgent = (bin) => {
  fs.rmSync(bin, { recursive: true, force: true }); fs.mkdirSync(bin, { recursive: true }); const file = path.join(HERE, 'fake-agent.mjs');
  if (process.platform === 'win32') fs.writeFileSync(path.join(bin, 'claude.cmd'), `@node "${file}" %*\r\n`); else fs.writeFileSync(path.join(bin, 'claude'), `#!/bin/sh\nexec node "${file}" "$@"\n`, { mode: 0o755 });
};
