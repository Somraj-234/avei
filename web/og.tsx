// The picture people see when they share a link, 1200 x 630. Left of the playhead the name is finished film; right of it, it is still points you can move.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

type Point = [number, number];
const BLUE = '#0e5ae3', INK = '#21201c', LINE = '#c9c9c4', TOP = 128, HEAD = 552;   // HEAD: the playhead, through the middle of the V
const LETTERS: { x: number; shapes: Point[][] }[] = [
  { x: 64, shapes: [[[0, 280], [128, 0], [232, 0], [360, 280], [268, 280], [246, 232], [114, 232], [92, 280]], [[180, 87.5], [217.7, 170], [142.3, 170]]] },
  { x: 372, shapes: [[[0, 0], [92, 0], [180, 192.5], [268, 0], [360, 0], [232, 280], [128, 280]]] },
  { x: 768, shapes: [[[0, 0], [236, 0], [236, 64], [84, 64], [84, 108], [216, 108], [216, 170], [84, 170], [84, 216], [236, 216], [236, 280], [0, 280]]] },
  { x: 1052, shapes: [[[0, 0], [84, 0], [84, 280], [0, 280]]] },
];
const points = LETTERS.flatMap(({ x, shapes }) => shapes.flat().map(([a, b]): Point => [x + a, TOP + b]));
const name = LETTERS.map(({ x, shapes }) => shapes.map((s) => `M${s.map(([a, b]) => `${x + a} ${TOP + b}`).join('L')}Z`).join('')).join('');

const Og: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fontFamily="Open Runde" fill={INK}>
  <defs><clipPath id="film"><rect width={HEAD} height="630" /></clipPath><clipPath id="code"><rect x={HEAD} width={1200 - HEAD} height="630" /></clipPath></defs>
  <rect width="1200" height="630" fill="#fff" />
  <path d={name} fillRule="evenodd" stroke={INK} strokeWidth="6" strokeLinejoin="round" clipPath="url(#film)" />
  <path d={name} fill="none" stroke={LINE} strokeWidth="3" strokeLinejoin="round" clipPath="url(#code)" />
  <g fill="#fff" stroke={LINE} strokeWidth="3">{points.filter(([x]) => x > HEAD + 10).map(([x, y]) => <rect key={`${x} ${y}`} x={x - 5} y={y - 5} width="10" height="10" rx="2" />)}</g>
  <path d={`M${HEAD} 92V444`} stroke={BLUE} strokeWidth="4" strokeLinecap="round" /><circle cx={HEAD} cy="92" r="10" fill={BLUE} />
  <text x="64" y="540" fontSize="40" fontWeight="500" letterSpacing="-1">Your agent makes the video.<tspan dx="12" fill="#82827a">You click what to change.</tspan></text>
</svg>;
export const picture = (regular: string, medium: string) => `<style>@font-face{font-family:"Open Runde";font-weight:400;src:url(data:font/woff2;base64,${regular})}@font-face{font-family:"Open Runde";font-weight:500;src:url(data:font/woff2;base64,${medium})}body{margin:0}svg{display:block}</style>${renderToStaticMarkup(<Og />)}`;
