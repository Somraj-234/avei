// Preview only: also adds data-src="file:line", so a note says which line of code drew the item.
import type { JSX as ReactJSX } from 'react';
import { Fragment, jsxDEV as dev } from 'react/jsx-dev-runtime';
import { typeOf } from './index';
export { Fragment };
export type { ReactJSX as JSX };
type Source = { fileName: string; lineNumber: number };
const jsx = dev as (type: unknown, props: object, key: unknown, isStatic: boolean, source?: Source, self?: unknown) => ReactJSX.Element;
export const jsxDEV = (type: unknown, props: object, key: unknown, isStatic: boolean, source?: Source, self?: unknown) => {
  if (typeof type !== 'string' || !source) return jsx(type, props, key, isStatic, source, self);
  const e = typeOf(type, props as never);
  return jsx(e.type, { ...e.props, 'data-src': `${source.fileName}:${source.lineNumber}` }, key, isStatic, source, self);
};
