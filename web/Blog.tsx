import React from 'react';
import { CUE_SHEET, day, Open } from './parts';
import rendering from './rendering.html';

export type Post = { slug: string; title: string; description: string; date: string; updated: string; /** the headings, for a long post */ contents?: string[][]; body: React.ReactNode };

export const POSTS: Post[] = [
  { slug: 'how-we-made-exports-faster-than-remotion', date: '2026-12-26', updated: '2026-12-27', title: 'How we made video exports faster than Remotion', description: 'How code becomes a video, where the time goes, and how AVEI exports an 87-second video in 66.6 s instead of 103.3 s, or 18.1 s after one text change. With all measurements.',
    contents: [...rendering.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(([, id, title]) => [id, title]), body: <div dangerouslySetInnerHTML={{ __html: rendering }} /> },
  { slug: 'film-a-website-from-a-link', date: '2026-12-25', updated: '2026-12-27', title: 'Paste a link, get a video guide you can still edit', description: 'AVEI turns any website, also one on localhost, into a short guide video with one editable scene for each step.', body: <>
    <p>A screen recording is finished the moment you stop it. If a caption is wrong, or the button moved, you record again.</p>
    <p>The video guide in AVEI starts from a link and ends as a normal video. Every step is a scene. You can change its caption, move it, delete it, or ask your agent to do it.</p>
    <h2>What happens after you paste the link</h2><ol><li>Your agent looks at the pages and plans a short tour. You can say what to show, or leave it to the agent.</li><li>Chrome does the tour on the real site: scrolling, clicking and typing.</li><li>AVEI makes a video from sharp pictures of the pages. A drawn hand moves over them, and each action has its sound.</li></ol>
    <p>This way of filming is inspired by <a href={CUE_SHEET}>cue-sheet</a>, a skill by moguzbulbul in which an HTML page records itself and writes its own sound cues. AVEI has its own recorder for live websites, and also includes the cue-sheet skill for videos made from your own HTML pages.</p>
    <p>In our tries on two public sites, each guide took about 80 seconds to make and was about a minute long.</p>
    <h2>It looks, and does not touch</h2><p>A tour that clicks real buttons could do real damage. So requests that would save or send something after a click are held back, and buttons such as Delete, Pay and Log out are never pressed. To show a whole flow, tick “It may save things on the site” and use a test account.</p>
    <p>If the site needs a sign-in, you do it yourself in a Chrome window. The editor never sees your password. Your agent does get pictures of the pages it records, so check the video for private data before you share it.</p>
    <h2>Where it does not work</h2><p>Videos and animations on the site stand still, because the video uses pictures. Pages that check for robots, and parts inside an iframe, cannot be used.</p>
    <h2>Try it</h2><p>In the editor, choose New video, then Video guide. Or from a terminal: <code>node avei.mjs guide localhost:3000 "how to add a task"</code>.</p></> },
];
export const Blog: React.FC = () => <div className="wrap blog"><h1>Blog</h1><ul>{POSTS.map((p) => <li key={p.slug}><time dateTime={p.date}>{day(p.date)}</time><div><h2><a href={`/blog/${p.slug}/`}>{p.title}</a></h2><p>{p.description}</p></div></li>)}</ul></div>;
export const PostPage: React.FC<{ post: Post }> = ({ post }) => {
  const article = <article className={`post prose${post.contents ? '' : ' wrap'}`}><p className="back"><a href="/blog/">Blog</a></p><h1>{post.title}</h1><p className="lede"><time dateTime={post.date}>{day(post.date)}</time>{post.updated !== post.date && <>, updated <time dateTime={post.updated}>{day(post.updated)}</time></>}</p>{post.body}<p className="row"><Open /></p></article>;
  return post.contents ? <div className="wrap docs"><nav aria-label="On this page"><ul>{post.contents.map(([id, title]) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ul></nav>{article}</div> : article;
};
