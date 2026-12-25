/* THE input for every film (tested in a finished film): text on top, tools below, radius 32, hairline, soft shadow.
   Anchor by its bottom-right corner: it grows upward line by line. Derive every position from these exports. */
import React from 'react';

export const TXT = '#21201c', FONT = 28;
export const CTOP = 28, CLH = 40, CBAR = 78, SEND = 56, CPAD = 32, CRAD = 32;
/** height for n lines of text */
export const composerH = (lines = 1) => CTOP + lines * CLH + CBAR;
/** centre of the round send button */
export const sendC = (right: number, bottom: number) => ({ x: right - 18 - SEND / 2, y: bottom - 18 - SEND / 2 });
const Ico = { plus: <path d="M12 5v14M5 12h14" />, mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" /></> };
export const Composer: React.FC<{ right: number; bottom: number; w: number; h: number; o?: number; dy?: number; ring?: number; text?: string; ph?: string; press?: number; caret?: boolean }> =
  ({ right, bottom, w, h, o = 1, dy = 0, ring = 0, text = '', ph = '', press = 0, caret = false }) => (
    <div style={{ position: 'absolute', left: right - w, top: bottom - h + dy, width: w, height: h, borderRadius: CRAD, background: '#fff', opacity: o, 
      boxShadow: `0 0 0 1px rgba(0,0,0,${0.09 + 0.08 * ring}), 0 0 0 ${4 * ring}px rgba(31,94,255,${0.08 * ring}), 0 2px 4px rgba(0,0,0,.03), 0 10px 30px rgba(0,0,0,.06)` }}>
      <div style={{ position: 'absolute', left: CPAD, right: CPAD, top: CTOP, fontSize: FONT, lineHeight: `${CLH}px`, color: TXT }}>
        {text ? <>{text}{caret && <span style={{ display: 'inline-block', width: 2, height: 30, marginLeft: 2, verticalAlign: -6, background: TXT }} />}</> : <span style={{ color: '#a3a39e' }}>{ph}</span>}
      </div>
      <svg width={30} height={30} viewBox="0 0 24 24" style={{ position: 'absolute', left: 26, top: h - 18 - SEND / 2 - 15 }} fill="none" stroke={TXT} strokeWidth={1.8} strokeLinecap="round">{Ico.plus}</svg>
      <svg width={28} height={28} viewBox="0 0 24 24" style={{ position: 'absolute', left: w - 18 - SEND - 22 - 28, top: h - 18 - SEND / 2 - 14 }} fill="none" stroke={TXT} strokeWidth={1.8} strokeLinecap="round">{Ico.mic}</svg>
      <div style={{ position: 'absolute', left: w - 18 - SEND, top: h - 18 - SEND, width: SEND, height: SEND, borderRadius: '50%', background: text ? '#0d0d0d' : '#e3e3e0', display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.12 * press})` }}>
        <svg width={26} height={26} viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
