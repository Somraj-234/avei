// Every file of the website that is made from code: path -> text. tools/build-site.mjs writes them into site/.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Blog, POSTS, PostPage } from './Blog';
import { Docs, DOCS } from './Docs';
import { CHAPTERS, Home } from './Home';
import { EditorPage, NAME, Page, REPO, SITE, type PageInfo } from './parts';
import { plain, QUESTIONS } from './questions';

const ABOUT = 'AVEI is a free, open-source, local AI video editor for Claude Code and Codex. Your agent writes a Remotion video, you edit it visually and export an MP4.';
const org = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'AVEI', alternateName: 'Agentic video editor interface', url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/icon.png` }, sameAs: [REPO] }, by = { '@id': org['@id'] };
const site = { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'AVEI', alternateName: NAME, url: `${SITE}/`, inLanguage: 'en', publisher: by };
const app = { '@type': 'SoftwareApplication', '@id': `${SITE}/#app`, name: 'AVEI', alternateName: 'Agentic video editor interface', publisher: by, softwareHelp: `${SITE}/docs/`, downloadUrl: REPO, description: ABOUT, url: `${SITE}/`, image: `${SITE}/og.png`, applicationCategory: 'MultimediaApplication', operatingSystem: 'Windows, macOS, Linux', softwareRequirements: 'Node.js 22 or newer, ffmpeg, Google Chrome or Microsoft Edge', license: 'https://opensource.org/license/mit', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, sameAs: [REPO],
  featureList: ['Change text, colour, size, font and animation by clicking the video', 'Pin notes to exact moments and send them to Claude Code or Codex', 'Export only the seconds that changed', 'Make a video guide of a website from a link', 'Make sound effects from a description', 'Start a video from a skill someone shared on GitHub', 'Runs on your own computer without an account'] };
const video = { '@type': 'VideoObject', name: 'Guide to AVEI', description: 'Every feature of AVEI, shown in the real editor.', thumbnailUrl: `${SITE}/media/demo.webp`, contentUrl: `${SITE}/media/demo.mp4`, uploadDate: '2026-12-25T00:00:00Z', duration: 'PT2M20S', hasPart: CHAPTERS.map(([s, name], i) => ({ '@type': 'Clip', name, startOffset: s, endOffset: CHAPTERS[i + 1]?.[0] ?? 140, url: `${SITE}/#demo` })) };
const faq = { '@type': 'FAQPage', mainEntity: QUESTIONS.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text: plain(text) } })) };
const crumbs = (...way: [string, string][]) => ({ '@type': 'BreadcrumbList', itemListElement: way.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })) });

const PAGES: [PageInfo, React.ReactNode][] = [
  [{ path: '/', title: `${NAME} for Claude Code and Codex`, description: ABOUT, updated: '2026-12-27', data: [app, video, faq] }, <Home />],
  [{ path: '/docs/', title: 'AVEI docs: install it, make a video, export it', description: 'Install AVEI, use it from Claude Code or Codex, edit by hand, pin notes, make a video guide from a link, and export an MP4.', updated: '2026-12-27', data: [crumbs(['AVEI', '/'], ['Docs', '/docs/'])] }, <Docs />],
  [{ path: '/blog/', title: 'AVEI blog', description: 'How AVEI works, and what we learned while we built it.', updated: POSTS.map((p) => p.updated).sort().at(-1), data: [crumbs(['AVEI', '/'], ['Blog', '/blog/'])] }, <Blog />],
  ...POSTS.map((post): [PageInfo, React.ReactNode] => [{ path: `/blog/${post.slug}/`, title: post.title, description: post.description, type: 'article', updated: post.updated, data: [{ '@type': 'BlogPosting', headline: post.title, description: post.description, datePublished: post.date, dateModified: post.updated, image: `${SITE}/og.png`, mainEntityOfPage: `${SITE}/blog/${post.slug}/`, author: by, publisher: by }, crumbs(['AVEI', '/'], ['Blog', '/blog/'], [post.title, `/blog/${post.slug}/`])] }, <PostPage post={post} />]),
];
/** every page also says who made it, what it is and when it last changed */
for (const [info] of PAGES) info.data = [org, site, { '@type': 'WebPage', '@id': `${SITE + info.path}#page`, url: SITE + info.path, name: info.title, description: info.description, dateModified: info.updated, inLanguage: 'en', isPartOf: { '@id': site['@id'] } }, ...info.data];

const AGENTS = `# AVEI for agents

AVEI (Agentic video editor interface) is a local video editor that a person and an agent use together. You write the video as Remotion code. The person watches it, changes small things by hand, and sends you notes.

## Install it for a person

Needs Node.js 22 or newer, ffmpeg, and Chrome or Edge. Ask before you install anything.

- Any agent: \`npx skills add Somraj-234/avei -g\`
- Claude Code: \`git clone https://github.com/Somraj-234/avei.git ~/.claude/skills/avei\`
- Codex: \`git clone https://github.com/Somraj-234/avei.git ~/.codex/skills/avei\`

Then read \`SKILL.md\` in that folder. It says how to make a video, look at it, and read the notes: ${REPO}/blob/main/SKILL.md

## Commands

- \`node avei.mjs check\`: what is installed and what is missing
- \`node avei.mjs open\`: opens the editor at http://localhost:4600
- \`node avei.mjs new "Spring launch" teaser\`: makes a video from a preset and prints its folder
- \`node avei.mjs guide localhost:3000 "how to add a task"\`: makes a video guide of a website
- \`node avei.mjs frame spring-launch 4.5\`: saves a picture of one moment, so you can look at it
- \`node avei.mjs export spring-launch\`: makes the MP4

## Rules

- Change only the folder of the open video.
- A video is code that runs on the person's computer. Do not open videos from people they do not trust.
- A video guide only looks at a site. Use \`--save\` only with a test account and when the person asks for it.
`;
const LLMS = `# AVEI

> ${ABOUT}

AVEI stands for Agentic video editor interface. The short name is always written AVEI. It runs on the user's own computer, needs no account, and uploads nothing. Videos are Remotion (React) code. The code is MIT; Remotion itself is free for individuals, non-profit organisations and companies with up to 3 employees.

## Docs

${DOCS.map((d) => `- [${d.title}](${SITE}/docs/#${d.id})`).join('\n')}
- [Instructions for agents](${SITE}/agents.md)
- [Facts as JSON-LD](${SITE}/avei.jsonld)
- [README](https://raw.githubusercontent.com/Somraj-234/avei/main/README.md)
- [SKILL.md](https://raw.githubusercontent.com/Somraj-234/avei/main/SKILL.md)

## Blog

${POSTS.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}/): ${p.description}`).join('\n')}

## Questions

${QUESTIONS.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}
`;
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 26"><style>path{fill:#21201c}@media (prefers-color-scheme:dark){path{fill:#eeeeec}}</style><path d="M4 3.6v16.8a1.4 1.4 0 0 0 2.1 1.2l14-8.4a1.4 1.4 0 0 0 0-2.4l-14-8.4A1.4 1.4 0 0 0 4 3.6Z"/><circle cx="21" cy="20.5" r="4" fill="#0e5ae3"/></svg>\n';

export const files = (css: string, script: string): Record<string, string> => {
  const html = (info: PageInfo, body: React.ReactNode) => `<!doctype html>${renderToStaticMarkup(<Page info={info} css={css} script={script}>{body}</Page>)}\n`;
  return {
    ...Object.fromEntries(PAGES.map(([info, body]) => [`${info.path.slice(1)}index.html`, html(info, body)])),
    '404.html': html({ path: '/404', title: 'Not found | AVEI', description: 'This page does not exist.', data: [] }, <div className="wrap post prose"><h1>This frame is empty</h1><p className="lede">The page does not exist, or it was moved.</p><p className="row"><a className="button is-main" href="/">Back to the start</a><a className="button" href="/docs/">Read the docs</a></p></div>).replace('<link rel="canonical" href="' + SITE + '/404"/>', '<meta name="robots" content="noindex"/>'),
    'editor/index.html': html({ path: '/editor/', title: 'Open the editor | AVEI', description: 'Opens the AVEI editor that runs on your own computer.', bare: true, data: [] }, <EditorPage />).replace('<title>', '<meta name="robots" content="noindex"/><title>'),
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map(([p]) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${p.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`,
    'robots.txt': `# Everyone may read this site, AI crawlers too. Facts for them: ${SITE}/llms.txt\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
    'avei.jsonld': `${JSON.stringify({ '@context': 'https://schema.org', '@graph': [org, site, { ...app, dateModified: PAGES[0][0].updated }, video, faq] }, null, 2)}\n`,
    'llms.txt': LLMS, 'agents.md': AGENTS, 'icon.svg': ICON,
  };
};
