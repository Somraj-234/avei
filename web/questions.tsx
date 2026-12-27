// The questions on the first page. They are also in its FAQPage data and in llms.txt, so the answers are plain text with [links](https://…).
import React from 'react';

export const QUESTIONS: [string, string][] = [
  ['What is AVEI?', 'AVEI (Agentic video editor interface) is a free, open-source video editor that you share with an AI agent. The agent writes the video as [Remotion](https://www.remotion.dev) code. You watch it, change text, colour, sound and scenes yourself, and pin notes to exact moments for the agent to work on.'],
  ['Which AI agents does AVEI work with?', '[Claude Code](https://code.claude.com/docs) and [Codex](https://developers.openai.com/codex). AVEI finds the one you have installed and signed in to. If you have both, choose one in Settings.'],
  ['Can I edit a video that my agent made?', 'Yes, if it was made in AVEI. Click a text, colour, sound or scene in the video and change it, and the video’s files are updated. Your agent works on the same files, so you can take turns. A project made somewhere else does not open in AVEI by itself.'],
  ['Can AVEI cut camera footage?', 'It is not made for that. AVEI makes motion graphics: launch videos, explainers, teasers and website guides.'],
  ['Is AVEI free?', 'Yes. The code is under the [MIT licence](https://opensource.org/license/mit). It is built with Remotion, which is [free for individuals, non-profit organisations and companies with up to 3 employees](https://www.remotion.dev/docs/license); larger companies need a Remotion licence. Your agent uses your own plan.'],
  ['Do I need an account?', 'Not for AVEI. There is nothing to sign up for, and it runs on your own computer. Claude Code or Codex needs its own sign-in.'],
  ['Are my videos uploaded?', 'No. The videos and the editor stay on your computer. Only what you ask your agent goes to its provider, together with a picture of the thing you chose. [ElevenLabs](https://elevenlabs.io) is contacted only if you add your own key and confirm the cost.'],
  ['Can I use AVEI without an AI agent?', 'Yes. Wording, colours, size, fonts, text animation, background, volume, timing, scene order and export all work without one.'],
  ['Can I use video skills made by other people?', 'Yes. Choose New video, then Add a template, and paste a GitHub link. Your agent follows that skill in every video you start from it. A skill tells your agent what to do, so add only skills from people you trust.'],
  ['Does AVEI work on macOS and Linux?', 'It is written for Windows, macOS and Linux, but it has only been tested on Windows 11 so far.'],
];
const LINK = /\[([^\]]+)\]\((https:[^)]+)\)/;
export const plain = (text: string) => text.replace(new RegExp(LINK, 'g'), '$1');
/** split gives words, name, address, words, name, address… */
const Answer: React.FC<{ text: string }> = ({ text }) => { const p = text.split(LINK); return <p>{p.map((t, i) => (i % 3 === 0 ? t : i % 3 === 1 ? <a key={i} href={p[i + 1]}>{t}</a> : null))}</p>; };
export const Questions: React.FC = () => <section className="wrap questions" id="questions"><h2>Good questions. <span className="quiet">Short answers.</span></h2>
  <div>{QUESTIONS.map(([q, a]) => <article key={q}><h3>{q}</h3><Answer text={a} /></article>)}</div></section>;
