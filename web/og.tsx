// The picture people see when they share a link: the editor drawn as one SVG, 1200 x 630.
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const Handles: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => <g fill="#fff" stroke="#1f5eff" strokeWidth="3"><rect x={x} y={y} width={w} height={h} fill="none" />{[[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => <rect key={`${a} ${b}`} x={a - 6} y={b - 6} width="12" height="12" rx="2" />)}</g>;
const Og: React.FC = () => <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fontFamily="Open Runde" fill="#21201c">
  <rect width="1200" height="630" fill="#f4f4f2" />
  <g transform="translate(64 50) scale(1.5)"><path d="M4 3.6v16.8a1.4 1.4 0 0 0 2.1 1.2l14-8.4a1.4 1.4 0 0 0 0-2.4l-14-8.4A1.4 1.4 0 0 0 4 3.6Z" /><circle cx="21" cy="20.5" r="4" fill="#1f5eff" /></g><text x="112" y="79" fontSize="30" fontWeight="500">AVEI</text>
  <text x="64" y="176" fontSize="76" fontWeight="500" letterSpacing="-3">Your agent makes the film.</text>
  <text x="64" y="264" fontSize="76" fontWeight="500" letterSpacing="-3">You click<tspan dx="44" fill="#82827a">what to change.</tspan></text>
  <Handles x={52} y={194} w={328} h={88} />
  <g transform="translate(64 330)">
    <rect y="6" width="1072" height="340" rx="18" opacity=".07" /><rect width="1072" height="340" rx="18" fill="#fdfdfc" stroke="#000" strokeOpacity=".12" />
    <path d="M740 0V300" stroke="#000" strokeOpacity=".1" /><rect x="28" y="24" width="684" height="150" rx="4" fill="#f3f5f0" stroke="#000" strokeOpacity=".08" />
    <path d="M70 142 190 132 310 104 420 112 540 74 668 48" fill="none" stroke="#1f5eff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /><circle cx="668" cy="48" r="11" fill="#1f5eff" />
    <rect x="28" y="194" width="40" height="40" rx="10" /><path d="M42 205v18l15-9z" fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /><text x="84" y="220" fontSize="17"><tspan fontWeight="500">0:07.4</tspan><tspan fill="#63635e"> / 0:12.0</tspan></text>
    {[['Promise', 28, 168], ['Request', 200, 168], ['Result', 372, 196], ['Name', 572, 140]].map(([t, x, w]) => <g key={t}><rect x={x} y="250" width={w} height="40" rx="6" fill={t === 'Result' ? '#d8d8d3' : '#e9e9e6'} /><text x={Number(x) + 12} y="276" fontSize="16" fontWeight={t === 'Result' ? 500 : 400}>{t}</text></g>)}
    <path d="M452 240V300" stroke="#1f5eff" strokeWidth="3" /><circle cx="452" cy="240" r="8" fill="#1f5eff" />
    <rect x="764" y="24" width="284" height="96" rx="12" fill="#e9e9e6" /><circle cx="790" cy="51" r="12" fill="#1f5eff" /><text x="790" y="56.500" fontSize="15" fontWeight="500" fill="#fff" textAnchor="middle">1</text><text x="812" y="57" fontSize="17"><tspan fontWeight="500">0:07.4</tspan><tspan fill="#63635e" dx="8">Drawing</tspan></text><text x="780" y="98" fontSize="19">Draw this line slower</text>
    <text x="780" y="158" fontSize="19">It takes 2 s now.</text>
    <rect x="764" y="214" width="284" height="70" rx="16" fill="#fff" stroke="#000" strokeOpacity=".4" /><text x="784" y="256" fontSize="18" fill="#82827a">Ask for anything</text><circle cx="1016" cy="249" r="20" fill="#1f5eff" /><path d="M1016 258v-17m-8 8 8-8 8 8" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
  </g>
</svg>;
export const picture = (regular: string, medium: string) => `<style>@font-face{font-family:"Open Runde";font-weight:400;src:url(data:font/woff2;base64,${regular})}@font-face{font-family:"Open Runde";font-weight:500;src:url(data:font/woff2;base64,${medium})}body{margin:0}svg{display:block}</style>${renderToStaticMarkup(<Og />)}`;
