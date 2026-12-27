// What every page of the website shares. React runs only while the site is built; the visitor gets plain HTML.
import React from 'react';

export const SITE = 'https://www.avei.space';
export const REPO = 'https://github.com/Somraj-234/avei';
/** what it is called where it needs the long name */
export const NAME = 'AVEI - Agentic video editor interface';
export const day = (date: string) => new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const CUE_SHEET = 'https://github.com/moguzbulbul/cue-sheet';
export const CLONE = 'git clone https://github.com/Somraj-234/avei.git\ncd avei\nnode avei.mjs open';

export const Icon: React.FC<{ d: string; solid?: boolean }> = ({ d, solid }) => <svg className={solid ? 'icon is-solid' : 'icon'} viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d={d} /></svg>;
export const ICONS = {
  play: 'M6.5 4.2v11.6L15.8 10z', copy: 'M7 7V3.5h9.5V13H13M3.5 7H13v9.5H3.5z', undo: 'M7.5 4.5 4 8l3.5 3.5M4 8h8a4 4 0 0 1 0 8H9', down: 'm6 8 4 4 4-4', up: 'M10 16V4.5M5 9l5-5 5 5', go: 'm8 5 5 5-5 5', plus: 'M10 5v10M5 10h10',
};
const GitHub: React.FC = () => <svg className="icon is-solid" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg>;
export const Star: React.FC<{ short?: boolean }> = ({ short }) => <a className={short ? 'button is-star is-short' : 'button is-star'} href={REPO}><GitHub /><span>Star on GitHub</span></a>;
export const Mark: React.FC = () => <svg className="mark" viewBox="0 0 26 26" aria-hidden="true" focusable="false"><path className="mark-play" d="M4 3.6v16.8a1.4 1.4 0 0 0 2.1 1.2l14-8.4a1.4 1.4 0 0 0 0-2.4l-14-8.4A1.4 1.4 0 0 0 4 3.6Z" /><circle className="mark-dot" cx="21" cy="20.5" r="4" /></svg>;
export const ThemeButton: React.FC = () => <button type="button" className="icon-button" data-theme-button aria-label="Switch between light and dark">
  <svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path className="moon" d="M16.5 11.8A7 7 0 0 1 8.2 3.5a7 7 0 1 0 8.3 8.3Z" /><g className="sun"><circle cx="10" cy="10" r="3.2" /><path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7 6 6M14 14l1.3 1.3M4.7 15.3 6 14M14 6l1.3-1.3" /></g></svg></button>;
export const Open: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children = 'Open the editor', className = 'button is-main' }) => <a className={className} href="/editor/">{children}</a>;
export const Command: React.FC<{ children: string; label?: string }> = ({ children, label = 'Copy the commands' }) => <div className="command"><pre tabIndex={0}><code>{children}</code></pre><button type="button" className="icon-button" data-copy={children} aria-label={label}><Icon d={ICONS.copy} /></button></div>;

const Header: React.FC = () => <header className="top"><div className="wrap top-in">
  <a className="brand" href="/" aria-label="AVEI, home"><Mark />AVEI</a>
  <nav aria-label="Main"><a href="/#features">Features</a><a href="/#demo">Demo</a><a href="/docs/">Docs</a><a href="/blog/">Blog</a></nav>
  <div className="top-end"><ThemeButton /><Star short /><Open className="button is-strong">Open the editor</Open></div>
</div></header>;
const Footer: React.FC<{ updated?: string }> = ({ updated }) => <footer className="foot"><div className="wrap">
  <div className="foot-links">
    <p>{NAME}. Free, open source, and on your own computer.</p>
    <nav aria-label="Product"><h2>Product</h2><a href="/#features">Features</a><a href="/#demo">Demo</a><a href="/#start">Get it</a></nav>
    <nav aria-label="Learn"><h2>Learn</h2><a href="/docs/">Docs</a><a href="/blog/">Blog</a><a href="/#questions">Questions</a></nav>
    <nav aria-label="Project"><h2>Project</h2><a href={REPO}>GitHub</a><a href={`${REPO}/issues`}>Report a problem</a><a href={`${REPO}/blob/main/LICENSE`}>MIT licence</a></nav>
    <nav aria-label="For agents"><h2>For agents</h2><a href="/llms.txt">llms.txt</a><a href="/agents.md">agents.md</a><a href="/avei.jsonld">avei.jsonld</a></nav>
  </div>
  <svg className="giant" viewBox="0 0 1240 424" role="img" aria-label="AVEI"><text x="-18" y="418">AVEI</text><circle cx="1184" cy="364" r="54" /></svg>
  <p className="fine">Built with <a href="https://www.remotion.dev">Remotion</a>, which is free for individuals, non-profit organisations and companies with up to 3 employees. Not connected to Remotion, Anthropic, OpenAI, Google or ElevenLabs.{updated && <> Updated <time dateTime={updated}>{day(updated)}</time>.</>}</p>
</div></footer>;
/** the page that finds the editor on the visitor's own computer and shows it; site.js does the looking */
export const EditorPage: React.FC = () => <div className="finder" data-finder>
  <a className="brand" href="/"><Mark />AVEI</a>
  <h1>Open the editor</h1>
  <p role="status" data-say>AVEI runs on your own computer. If it is running already, open <a href="http://localhost:4600">localhost:4600</a>.</p>
  <div data-missing>
    <Command>{CLONE}</Command>
    <p>You need <a href="https://nodejs.org">Node.js 22</a> or newer. The first start shows what else is missing, and can install the packages for you.</p>
  </div>
  <div className="finder-row"><button type="button" className="button is-main" data-again hidden>Try again</button><a className="button" data-direct href="http://localhost:4600">Open it in this tab</a><a className="button" href="/">Back to the website</a></div>
</div>;

export type PageInfo = { path: string; title: string; description: string; type?: 'website' | 'article'; /** the day its text last changed. Search engines and AI tools read it, so keep it true */ updated?: string; /** only the content, no header and footer */ bare?: boolean; data: object[] };
export const Page: React.FC<{ info: PageInfo; css: string; script: string; children: React.ReactNode }> = ({ info, css, script, children }) => <html lang="en">
  <head>
    <meta charSet="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{info.title}</title><meta name="description" content={info.description} />
    <link rel="canonical" href={SITE + info.path} />
    <meta property="og:type" content={info.type ?? 'website'} /><meta property="og:site_name" content="AVEI" /><meta property="og:title" content={info.title} /><meta property="og:description" content={info.description} /><meta property="og:url" content={SITE + info.path} />
    {info.updated && <meta property="og:updated_time" content={info.updated} />}
    <meta property="og:image" content={`${SITE}/og.png`} /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" /><meta property="og:image:alt" content="The name AVEI with a playhead through it: solid letters on the left, outlines on the right" /><meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#f4f4f2" media="(prefers-color-scheme: light)" /><meta name="theme-color" content="#111110" media="(prefers-color-scheme: dark)" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" /><link rel="apple-touch-icon" href="/icon.png" />
    <link rel="alternate" type="application/ld+json" href="/avei.jsonld" title="Facts about AVEI" /><link rel="alternate" type="text/plain" href="/llms.txt" title="AVEI for language models" />
    <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch{}" }} />
    <link rel="preload" as="font" type="font/woff2" href="/fonts/open-runde-500.woff2" crossOrigin="" /><link rel="preload" as="font" type="font/woff2" href="/fonts/open-runde-400.woff2" crossOrigin="" />
    <style dangerouslySetInnerHTML={{ __html: css }} />
    <script type="module" src={script} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': info.data }).replace(/</g, '\\u003c') }} />
  </head>
  {info.bare ? <body><main id="main">{children}</main></body> : <body><a className="skip" href="#main">Skip to the content</a><Header /><main id="main">{children}</main><Footer updated={info.updated} /></body>}
</html>;
