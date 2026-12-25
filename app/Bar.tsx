import React from 'react';

/** how far a long job is. Without a number: it moves, and does not say how far */
export const Bar: React.FC<{ label: string; pct?: number }> = ({ label, pct }) =>
  <div className="bar" role="progressbar" aria-label={label} aria-valuenow={pct}><i key={String(pct === undefined)} style={pct === undefined ? undefined : { translate: `${pct - 100}%` }} /></div>;
