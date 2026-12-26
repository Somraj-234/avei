// Every file of the website that is made from code: path -> text. tools/build-site.mjs writes them into site/.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Blog, POSTS, PostPage } from './Blog';
import { Docs, DOCS, QUESTIONS } from './Docs';
import { CHAPTERS, Home } from './Home';
import { EditorPage, Page, REPO, SITE, type PageInfo } from './parts';

const ABOUT = 'AVEI is a free, open-source video editor for Claude Code and Codex. Your agent writes the film as code, you click what to change, and export an MP4.';
const app = { '@type': 'SoftwareApplication', '@id': `${SITE}/#app`, name: 'AVEI', alternateName: ['Agentic Video Editor Interface', 'Film editor'], description: ABOUT, url: `${SITE}/`, image: `${SITE}/og.png`, applicationCategory: 'MultimediaApplication', operatingSystem: 'Windows, macOS, Linux', softwareRequirements: 'Node.js 22 or newer, ffmpeg, Google Chrome or Microsoft Edge', license: 'https://opensource.org/license/mit', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, sameAs: [REPO],
  featureList: ['Change text, colour, size, font and animation by clicking the film', 'Pin notes to exact moments and send them to Claude Code or Codex', 'Export only the seconds that changed', 'Make a video guide of a website from a link', 'Make sound effects from a description', 'Runs on your own computer without an account'] };
const video = { '@type': 'VideoObject', name: 'Guide to AVEI', description: 'Every feature of the AVEI film editor, shown in the real editor.', thumbnailUrl: `${SITE}/media/demo.webp`, contentUrl: `${SITE}/media/demo.mp4`, uploadDate: '2026-12-25T00:00:00Z', duration: 'PT2M20S', hasPart: CHAPTERS.map(([s, name], i) => ({ '@type': 'Clip', name, startOffset: s, endOffset: CHAPTERS[i + 1]?.[0] ?? 140, url: `${SITE}/#demo` })) };
const faq = { '@type': 'FAQPage', mainEntity: QUESTIONS.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) };
const crumbs = (...way: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: way.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });

const PAGES: [PageInfo, React.ReactNode][] = [
  [{ path: '/', title: 'AVEI: the video editor you share with your AI agent', description: ABOUT, data: [{ '@type': 'WebSite', name: 'AVEI', url: `${SITE}/` }, app, video] }, <Home />],
  [{ path: '/docs/', title: 'AVEI docs: install it, make a film, export it', description: 'Install AVEI, use it from Claude Code or Codex, edit by hand, pin notes, make a video guide from a link, and export an MP4.', data: [faq, crumbs(['AVEI', '/'], ['Docs', '/docs/'])] }, <Docs />],
  [{ path: '/blog/', title: 'AVEI blog', description: 'How AVEI works, and what we learned while we built it.', data: [crumbs(['AVEI', '/'], ['Blog', '/blog/'])] }, <Blog />],
  ...POSTS.map((post): [PageInfo, React.ReactNode] => [{ path: `/blog/${post.slug}/`, title: post.title, description: post.description, type: 'article', data: [{ '@type': 'BlogPosting', headline: post.title, description: post.description, datePublished: post.date, image: `${SITE}/og.png`, mainEntityOfPage: `${SITE}/blog/${post.slug}/`, author: { '@type': 'Organization', name: 'AVEI', url: `${SITE}/` } }, crumbs(['AVEI', '/'], ['Blog', '/blog/'], [post.title, `/blog/${post.slug}/`])] }, <PostPage post={post} />]),
];

const AGENTS = `# AVEI for agents

AVEI (Agentic Video Editor Interface) is a local video editor that a person and an agent use together. You write the film as Remotion code. The person watches it, changes small things by hand, and sends you notes. Inside the app it is called Film editor.

## Install it for a person

Needs Node.js 22 or newer, ffmpeg, and Chrome or Edge. Ask before you install anything.

- Claude Code: \`git clone https://github.com/Somraj-234/avei.git ~/.claude/skills/film-editor\`
- Codex: \`git clone https://github.com/Somraj-234/avei.git ~/.codex/skills/film-editor\`

Then read \`SKILL.md\` in that folder. It says how to make a film, look at it, and read the notes: ${REPO}/blob/main/SKILL.md

## Commands

- \`node film-editor.mjs check\`: what is installed and what is missing
- \`node film-editor.mjs open\`: opens the editor at http://localhost:4600
- \`node film-editor.mjs new "Spring launch" teaser\`: makes a film from a preset and prints its folder
- \`node film-editor.mjs guide localhost:3000 "how to add a task"\`: makes a video guide of a website
- \`node film-editor.mjs frame spring-launch 4.5\`: saves a picture of one moment, so you can look at it
- \`node film-editor.mjs export spring-launch\`: makes the MP4

## Rules

- Change only the folder of the open film.
- A film is code that runs on the person's computer. Do not open films from people they do not trust.
- A video guide only looks at a site. Use \`--save\` only with a test account and when the person asks for it.
`;
const LLMS = `# AVEI

> ${ABOUT}

AVEI stands for Agentic Video Editor Interface. It runs on the user's own computer, needs no account, and uploads nothing. Films are Remotion (React) code. The code is MIT; Remotion itself is free for individuals and companies of up to 3 people.

## Docs

${DOCS.map((d) => `- [${d.title}](${SITE}/docs/#${d.id})`).join('\n')}
- [Instructions for agents](${SITE}/agents.md)
- [Facts as JSON](${SITE}/avei.json)
- [README](https://raw.githubusercontent.com/Somraj-234/avei/main/README.md)
- [SKILL.md](https://raw.githubusercontent.com/Somraj-234/avei/main/SKILL.md)

## Blog

${POSTS.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}/): ${p.description}`).join('\n')}

## Questions

${QUESTIONS.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}
`;
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 26"><style>path{fill:#21201c}@media (prefers-color-scheme:dark){path{fill:#eeeeec}}</style><path d="M4 3.6v16.8a1.4 1.4 0 0 0 2.1 1.2l14-8.4a1.4 1.4 0 0 0 0-2.4l-14-8.4A1.4 1.4 0 0 0 4 3.6Z"/><circle cx="21" cy="20.5" r="4" fill="#1f5eff"/></svg>\n';

export const files = (css: string, script: string): Record<string, string> => {
  const html = (info: PageInfo, body: React.ReactNode) => `<!doctype html>${renderToStaticMarkup(<Page info={info} css={css} script={script}>{body}</Page>)}\n`;
  return {
    ...Object.fromEntries(PAGES.map(([info, body]) => [`${info.path.slice(1)}index.html`, html(info, body)])),
    '404.html': html({ path: '/404', title: 'Not found | AVEI', description: 'This page does not exist.', data: [] }, <div className="wrap post prose"><h1>This frame is empty</h1><p className="lede">The page does not exist, or it was moved.</p><p className="row"><a className="button is-main" href="/">Back to the start</a><a className="button" href="/docs/">Read the docs</a></p></div>).replace('<link rel="canonical" href="' + SITE + '/404"/>', '<meta name="robots" content="noindex"/>'),
    'editor/index.html': html({ path: '/editor/', title: 'Open the editor | AVEI', description: 'Opens the AVEI editor that runs on your own computer.', bare: true, data: [] }, <EditorPage />).replace('<title>', '<meta name="robots" content="noindex"/><title>'),
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(([p]) => `  <url><loc>${SITE}${p.path}</loc></url>`).join('\n')}\n</urlset>\n`,
    'robots.txt': `# Everyone may read this site, AI crawlers too. Facts for them: ${SITE}/llms.txt\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
    'avei.json': `${JSON.stringify({ '@context': 'https://schema.org', '@graph': [app, video, faq] }, null, 2)}\n`,
    'llms.txt': LLMS, 'agents.md': AGENTS, 'icon.svg': ICON,
  };
};
